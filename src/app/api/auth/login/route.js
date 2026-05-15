import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import LoginEvent from "@/models/LoginEvent";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import axios from "axios";
import { sendSecurityAlert } from "@/services/emailService";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_for_dev_only";

export async function POST(req) {
  try {
    await dbConnect();
    
    // Also accept behavioral data
    const { email, password, fingerprintId, typingSpeed, deviceType, browser } = await req.json();
    const ipAddress = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "unknown";

    if (!email || !password) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    
    // Log the event initially as SUCCESS or FAILED
    const eventStatus = isMatch ? "SUCCESS" : "FAILED";
    
    // Real ML Calculation logic
    let riskScore = 0;
    if (eventStatus === "SUCCESS") {
       try {
         const mlResponse = await axios.post("http://127.0.0.1:8000/analyze", {
           user_id: user._id.toString(),
           typing_speed: typingSpeed || 150,
           time_of_day: new Date().getHours() + new Date().getMinutes() / 60.0,
           is_new_device: 0, // Simplified for now
           is_new_ip: 0,
           is_new_browser: 0
         });
         riskScore = mlResponse.data.risk_score;
       } catch (e) {
         console.error("ML service unavailable, defaulting risk score to 0");
       }
    }

    const event = await LoginEvent.create({
      userId: user._id,
      ipAddress,
      userAgent,
      deviceType: deviceType || "desktop",
      browser: browser || "unknown",
      behaviorMetrics: {
        typingSpeed: typingSpeed || 0,
        fingerprintId: fingerprintId || "unknown",
      },
      status: eventStatus,
      riskScore,
    });

    if (!isMatch) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // High risk check
    if (riskScore > 70) {
      event.status = "BLOCKED";
      await event.save();
      await sendSecurityAlert(user.email, "High Risk Login Attempt Blocked");
      return NextResponse.json({ error: "Login blocked due to high security risk." }, { status: 403 });
    } else if (riskScore > 30) {
      event.status = "CHALLENGED";
      await event.save();
      await sendSecurityAlert(user.email, "Unusual Login Attempt - OTP Required");
      // For this demo, we'll just return a CHALLENGE status and let the frontend handle it
      return NextResponse.json({ 
        message: "MFA Required", 
        challengeRequired: true,
        riskScore
      }, { status: 200 });
    }

    const token = jwt.sign({ userId: user._id, role: user.role }, JWT_SECRET, { expiresIn: "1d" });

    const response = NextResponse.json({ 
      message: "Login successful", 
      user: { id: user._id, email: user.email, name: user.name },
      riskScore
    }, { status: 200 });
    
    response.cookies.set("token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production" });
    
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
