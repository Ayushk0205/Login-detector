import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import LoginLog from "@/models/LoginLog";
import Device from "@/models/Device";
import Session from "@/models/Session";
import Alert from "@/models/Alert";
import RiskScore from "@/models/RiskScore";
import bcrypt from "bcryptjs";
import { signToken } from "@/lib/jwt";
import { getGeoLocation } from "@/lib/geoLocation";
import { evaluateDeterministicRisk } from "@/lib/riskEngine";
import { sendVerificationOTP, sendSecurityAlert } from "@/services/emailService";
import axios from "axios";

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://127.0.0.1:8000";

export async function POST(req) {
  try {
    await dbConnect();
    const body = await req.json();
    const { email, password, fingerprintId, typingSpeed, deviceType, browser, loginType } = body;
    
    const ipAddress = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "unknown";

    if (!email || !password) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const now = new Date();
    if (user.lockUntil && user.lockUntil > now) {
      const remainingTimeMs = user.lockUntil - now;
      let remainingHours = Math.floor(remainingTimeMs / (1000 * 60 * 60));
      let remainingMinutes = Math.ceil((remainingTimeMs % (1000 * 60 * 60)) / (1000 * 60));
      
      if (remainingMinutes === 60) {
        remainingHours += 1;
        remainingMinutes = 0;
      }
      
      let timeString = "";
      if (remainingHours > 0) {
        if (remainingMinutes > 0) {
          timeString = `${remainingHours} hour${remainingHours > 1 ? "s" : ""} and ${remainingMinutes} minute${remainingMinutes > 1 ? "s" : ""}`;
        } else {
          timeString = `${remainingHours} hour${remainingHours > 1 ? "s" : ""}`;
        }
      } else {
        timeString = `${remainingMinutes} minute${remainingMinutes > 1 ? "s" : ""}`;
      }

      return NextResponse.json({
        error: `Too many login attempts. This account is temporarily locked. Please try again in ${timeString}.`
      }, { status: 403 });
    }

    if (user.lockUntil && user.lockUntil <= now) {
      user.loginAttempts = 0;
      user.lockUntil = undefined;
      await user.save();
    }

    if (user.isDisabled) {
      return NextResponse.json({ error: "This account has been disabled by system administration." }, { status: 403 });
    }
    const adminEmail = process.env.ADMIN_EMAIL || "admin@secguard.com";

    // Auto-promote owner email to admin role if it matches the ADMIN_EMAIL configuration
    if (email.toLowerCase() === adminEmail.toLowerCase() && user.role !== "admin") {
      user.role = "admin";
      await user.save();
    }

    if (loginType === "admin") {
      // Strictly restrict administrative login to the primary owner email address
      if (email.toLowerCase() !== adminEmail.toLowerCase() || user.role !== "admin") {
        return NextResponse.json({ 
          error: "Access Denied: Administrative console access is strictly restricted to the primary owner." 
        }, { status: 403 });
      }
    }

    if (loginType === "user" && user.role === "admin") {
      return NextResponse.json({ 
        error: "Security Restriction: Administrative accounts must authenticate through the dedicated Security Admin console." 
      }, { status: 403 });
    }

    const previousAttempts = user.loginAttempts || 0;
    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (isMatch) {
      if (user.loginAttempts > 0 || user.lockUntil) {
        user.loginAttempts = 0;
        user.lockUntil = undefined;
        await user.save();
      }
    } else {
      user.loginAttempts = (user.loginAttempts || 0) + 1;
      if (user.loginAttempts >= 3) {
        user.lockUntil = new Date(Date.now() + 5 * 60 * 60 * 1000);
      }
      await user.save();
    }

    if (isMatch && !user.isVerified) {
      // Regenerate OTP and request verification
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      user.otpCode = otp;
      user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
      await user.save();

      await sendVerificationOTP(user.email, otp);

      return NextResponse.json({
        error: "Email verification required. A new OTP has been sent to your email.",
        verificationRequired: true,
        email: user.email
      }, { status: 403 });
    }

    const eventStatus = isMatch ? "SUCCESS" : "FAILED";


    // 1. Fetch location data using geo ip lookup
    const location = await getGeoLocation(ipAddress);

    // 2. Fetch recent successful login logs to check indicators
    const previousSuccessLogs = await LoginLog.find({ userId: user._id, status: "SUCCESS" })
      .sort({ timestamp: -1 })
      .limit(10);

    const hasSameFingerprint = previousSuccessLogs.some(
      (log) => log.behaviorMetrics?.fingerprintId === fingerprintId
    );
    const hasSameIp = previousSuccessLogs.some((log) => log.ipAddress === ipAddress);
    const hasSameBrowser = previousSuccessLogs.some((log) => log.browser === browser);

    const isNewDevice = hasSameFingerprint ? 0 : 1;
    const isNewIp = hasSameIp ? 0 : 1;
    const isNewBrowser = hasSameBrowser ? 0 : 1;

    // A. Query historical logs for various security metrics
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const oneMinuteAgo = new Date(Date.now() - 1 * 60 * 1000);

    // 1. Failed attempts in the last 1 minute (for Brute Force check)
    const recentFailedAttempts = await LoginLog.countDocuments({
      userId: user._id,
      status: "FAILED",
      timestamp: { $gte: oneMinuteAgo }
    });

    // 2. Unusual login frequency: Total attempts by this user in the last 5 minutes
    const loginFrequency5Min = await LoginLog.countDocuments({
      userId: user._id,
      timestamp: { $gte: fiveMinutesAgo }
    });

    // 3. Credential stuffing: Unique usernames/userIDs attempted from this IP in the last 5 minutes
    const uniqueUsersFromIp = await LoginLog.distinct("userId", {
      ipAddress,
      timestamp: { $gte: fiveMinutesAgo }
    });
    const credentialStuffingDetected = uniqueUsersFromIp.length >= 3;

    // 4. VPN / Proxy Detection (mocked check using standard patterns or headers)
    const isVpn = ipAddress.startsWith("10.0.") || 
                  ipAddress.startsWith("172.16.") || 
                  userAgent.toLowerCase().includes("tor browser") ||
                  req.headers.get("x-vpn-detected") === "true";

    // 5. Blacklisted IP check
    const ipBlacklist = ["185.220.101.5", "45.178.230.10", "190.2.140.10", "82.102.23.10"];
    const isIpBlacklisted = ipBlacklist.includes(ipAddress);

    // 3. Create initial current event record for deterministic evaluation
    const currentEvent = {
      ipAddress,
      deviceType: deviceType || "desktop",
      browser: browser || "unknown",
      location,
      timestamp: new Date(),
      fingerprintId,
      typingSpeed,
      recentFailedAttempts,
      loginFrequency5Min,
      credentialStuffingDetected,
      isVpn,
      isIpBlacklisted
    };

    // 4. Compute deterministic risk rules
    const deterministic = evaluateDeterministicRisk(currentEvent, previousSuccessLogs);
    let riskScore = deterministic.score;
    let reasons = deterministic.reasons;
    let threatLevel = deterministic.threatLevel;
    let threatAction = deterministic.action;

    // 5. Send data to Python FastAPI ML microservice for dynamic anomaly scoring
    let mlPrediction = { isAnomalous: false, probability: 0 };
    if (eventStatus === "SUCCESS") {
      try {
        const timeOfDay = new Date().getHours() + new Date().getMinutes() / 60.0;
        const mlResponse = await axios.post(`${ML_SERVICE_URL}/analyze`, {
          user_id: user._id.toString(),
          typing_speed: typingSpeed || 150.0,
          time_of_day: timeOfDay,
          is_new_device: isNewDevice,
          is_new_ip: isNewIp,
          is_new_browser: isNewBrowser,
        }, { timeout: 2000 });

        if (mlResponse.data && mlResponse.data.status === "success") {
          const mlScore = mlResponse.data.risk_score;
          // Combine scores (hybrid blend)
          riskScore = Math.max(riskScore, mlScore);
          mlPrediction = {
            isAnomalous: mlResponse.data.is_anomalous || false,
            probability: mlScore / 100.0,
          };
          if (mlResponse.data.is_anomalous) {
            reasons.push("Machine learning behavioral anomaly alert flagged");
          }

          // Re-evaluate actions based on new combined risk score
          if (riskScore >= 86) {
            threatLevel = "CRITICAL";
            threatAction = "LOCK";
          } else if (riskScore >= 61) {
            threatLevel = "HIGH";
            threatAction = "BLOCK";
          } else if (riskScore >= 31) {
            threatLevel = "MEDIUM";
            threatAction = "MFA";
          }
        }
      } catch (err) {
        console.error("FastAPI ML service offline, using rules engine defaults:", err.message);
      }
    }

    // 6. Handle Security Block / Challenges / Lockdown
    let finalStatus = eventStatus;
    if (isMatch) {
      if (threatAction === "LOCK" || threatAction === "BLOCK") {
        finalStatus = "BLOCKED";
      } else if (threatAction === "MFA") {
        finalStatus = "CHALLENGED";
      }
    }

    // 7. Write to LoginLog
    const log = await LoginLog.create({
      userId: user._id,
      ipAddress,
      userAgent,
      deviceType: deviceType || "desktop",
      browser: browser || "unknown",
      location,
      behaviorMetrics: {
        typingSpeed: typingSpeed || 0,
        fingerprintId: fingerprintId || "unknown",
      },
      status: finalStatus,
      riskScore,
    });

    // 8. Log detailed Risk Score metrics
    await RiskScore.create({
      userId: user._id,
      logId: log._id,
      score: riskScore,
      reasons,
      mlPrediction,
    });

    // 9. Handle password failure immediately if credentials do not match
    if (!isMatch) {
      if (user.loginAttempts >= 3) {
        await Alert.create({
          userId: user._id,
          logId: log._id,
          type: "BRUTE_FORCE",
          riskScore: riskScore || 50,
          resolved: false,
        });

        return NextResponse.json({
          error: "Invalid credentials. Too many failed attempts. This account has been locked for 5 hours."
        }, { status: 401 });
      }
      const attemptsRemaining = 3 - user.loginAttempts;
      return NextResponse.json({
        error: `Invalid credentials. ${attemptsRemaining} attempt${attemptsRemaining > 1 ? "s" : ""} remaining.`
      }, { status: 401 });
    }

    // 10. IF CRITICAL (LOCK ACCOUNT), set isDisabled = true, write database alert, send LOCK email and return forbidden
    if (threatAction === "LOCK") {
      user.isDisabled = true;
      await user.save();

      await Alert.create({
        userId: user._id,
        logId: log._id,
        type: "ACCOUNT_LOCKED",
        riskScore,
        resolved: false,
      });

      // Dispatch high-priority Account Locked warning email
      sendSecurityAlert(
        user.email,
        `Your account has been locked due to critical security threats (anomalous risk rating: ${riskScore}%). Please contact system administration to restore access.`,
        {
          ipAddress,
          location,
          browser: `${browser} (${deviceType || 'unknown'})`,
          riskScore,
          timestamp: log.createdAt || new Date(),
        }
      ).catch(err => console.error("Error sending lock notification email:", err));

      return NextResponse.json({ error: "Access Denied: This account has been locked due to critical cybersecurity threat flags. Admin has been notified." }, { status: 403 });
    }

    // 11. IF HIGH (BLOCK LOGIN), send alert email, log alert, and return forbidden
    if (threatAction === "BLOCK" || finalStatus === "BLOCKED") {
      let alertType = "ANOMALOUS_BEHAVIOR";
      if (isIpBlacklisted) alertType = "IP_BLACKLIST";
      else if (isVpn) alertType = "VPN_USAGE";
      else if (credentialStuffingDetected) alertType = "CREDENTIAL_STUFFING";
      else if (recentFailedAttempts >= 5) alertType = "BRUTE_FORCE";
      else if (isNewDevice) alertType = "NEW_DEVICE";

      await Alert.create({
        userId: user._id,
        logId: log._id,
        type: alertType,
        riskScore,
        resolved: false,
      });

      // Send real security alert email (asynchronously)
      sendSecurityAlert(
        user.email,
        `An anomalous login attempt was blocked on your account. The threat intelligence engine flagged this attempt as a ${alertType.replace("_", " ")} threat with a risk rating of ${riskScore}%.`,
        {
          ipAddress,
          location,
          browser: `${browser} (${deviceType || 'unknown'})`,
          riskScore,
          timestamp: log.createdAt || new Date(),
        }
      ).catch(err => console.error("Error sending security alert email:", err));

      return NextResponse.json({ error: "Access blocked due to extreme cybersecurity threat flags." }, { status: 403 });
    }

    // 12. IF MEDIUM (CHALLENGE MFA), return MFA challenge to front-end
    if (finalStatus === "CHALLENGED" || threatAction === "MFA") {
      // Send real security challenge email (asynchronously)
      sendSecurityAlert(
        user.email,
        `A login attempt flagged with moderate risk (${riskScore}%) is requiring multi-factor authentication (MFA) to proceed.`,
        {
          ipAddress,
          location,
          browser: `${browser} (${deviceType || 'unknown'})`,
          riskScore,
          timestamp: log.createdAt || new Date(),
        }
      ).catch(err => console.error("Error sending security challenge email:", err));

      // NOTE: Log low-intensity alert if user succeeded after 2 prior failures (before early return)
      if (previousAttempts === 2) {
        await Alert.create({
          userId: user._id,
          logId: log._id,
          type: "MULTIPLE_FAILURES",
          riskScore: 25,
          resolved: false,
        });
      }

      return NextResponse.json({
        message: "MFA challenge required",
        challengeRequired: true,
        riskScore,
        reasons,
        userId: user._id,
      }, { status: 200 });
    }

    // 12. Log trusted device records
    if (fingerprintId && fingerprintId !== "unknown") {
      await Device.findOneAndUpdate(
        { userId: user._id, fingerprintId },
        {
          deviceType: deviceType || "desktop",
          browser: browser || "unknown",
          lastUsedAt: new Date(),
        },
        { upsert: true, new: true }
      );
    }


    // 13. Create valid session cookie
    const token = signToken({ userId: user._id, role: user.role });
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 1 day
    await Session.create({
      userId: user._id,
      token,
      ipAddress,
      userAgent,
      deviceType: deviceType || "desktop",
      browser: browser || "unknown",
      isValid: true,
      expiresAt,
    });

    const response = NextResponse.json({
      message: "Login successful",
      user: { id: user._id, email: user.email, name: user.name, role: user.role },
      riskScore,
    }, { status: 200 });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      expires: expiresAt,
    });

    return response;
  } catch (error) {
    console.error("Login route error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
