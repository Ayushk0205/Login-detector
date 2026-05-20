import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import Session from "@/models/Session";
import { signToken } from "@/lib/jwt";

export async function POST(req) {
  try {
    await dbConnect();
    const { email, code } = await req.json();

    if (!email || !code) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (user.isVerified) {
      return NextResponse.json({ error: "Email is already verified." }, { status: 400 });
    }

    // Standard dev bypass: allow 123456 in dev environment or verify actual code
    const isDevelopment = process.env.NODE_ENV !== "production";
    const isMockMatch = isDevelopment && (code === "123456" || code === "000000");

    if (!isMockMatch) {
      if (!user.otpCode || user.otpCode !== code) {
        return NextResponse.json({ error: "Invalid verification code. Please try again." }, { status: 400 });
      }

      if (user.otpExpires && new Date(user.otpExpires) < new Date()) {
        return NextResponse.json({ error: "Verification code has expired. Please request a new one." }, { status: 400 });
      }
    }

    // Verification successful!
    user.isVerified = true;
    user.otpCode = undefined;
    user.otpExpires = undefined;
    await user.save();

    // Authenticate and issue session
    const token = signToken({ userId: user._id, role: user.role });
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 1 day

    // Record session in database
    const ipAddress = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "unknown";

    await Session.create({
      userId: user._id,
      token,
      ipAddress,
      userAgent,
      deviceType: "desktop",
      browser: "unknown",
      isValid: true,
      expiresAt,
    });

    const response = NextResponse.json({
      success: true,
      message: "Email successfully verified. Welcome to SecGuard!",
      user: { id: user._id, email: user.email, name: user.name, role: user.role }
    }, { status: 200 });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      expires: expiresAt,
      path: "/"
    });

    return response;
  } catch (error) {
    console.error("Verify OTP error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
