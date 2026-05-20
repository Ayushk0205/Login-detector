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

    if (loginType === "admin" && user.role !== "admin") {
      return NextResponse.json({ error: "Access Denied: Standard user accounts are not authorized to use the Admin Command Console." }, { status: 403 });
    }

    if (loginType === "user" && user.role === "admin") {
      return NextResponse.json({ error: "Security Restriction: Administrative accounts must authenticate through the dedicated Security Admin console." }, { status: 403 });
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

    // 3. Create initial current event record for deterministic evaluation
    const currentEvent = {
      ipAddress,
      deviceType: deviceType || "desktop",
      browser: browser || "unknown",
      location,
      timestamp: new Date(),
    };

    // 4. Compute deterministic risk rules
    const deterministic = evaluateDeterministicRisk(currentEvent, previousSuccessLogs);
    let riskScore = deterministic.score;
    let reasons = deterministic.reasons;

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
        }
      } catch (err) {
        console.error("FastAPI ML service offline, using rules engine defaults:", err.message);
      }
    }

    // 6. Handle Security Block / Challenges
    let finalStatus = eventStatus;
    if (isMatch) {
      if (riskScore > 70) {
        finalStatus = "BLOCKED";
      } else if (riskScore > 35) {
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

    // 10. If blocked, trigger Alert and return forbidden response
    if (finalStatus === "BLOCKED") {
      await Alert.create({
        userId: user._id,
        logId: log._id,
        type: isNewDevice ? "NEW_DEVICE" : "ANOMALOUS_BEHAVIOR",
        riskScore,
        resolved: false,
      });
      return NextResponse.json({ error: "Access blocked due to extreme cybersecurity threat flags." }, { status: 403 });
    }

    // 11. If challenged, notify frontend
    // NOTE: If the user passed with 2 prior failures, log the low-intensity alert BEFORE returning.
    if (previousAttempts === 2) {
      await Alert.create({
        userId: user._id,
        logId: log._id,
        type: "MULTIPLE_FAILURES",
        riskScore: 25,
        resolved: false,
      });
    }

    if (finalStatus === "CHALLENGED") {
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
