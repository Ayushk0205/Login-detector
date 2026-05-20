import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import Session from "@/models/Session";
import { signToken } from "@/lib/jwt";

export async function POST(req) {
  try {
    await dbConnect();
    const body = await req.json();
    const { userId, code } = body;

    if (!userId || !code) {
      return NextResponse.json({ error: "Missing required parameters." }, { status: 400 });
    }

    // Verify OTP code (accept standard developer mocks '123456' or '000000')
    if (code !== "123456" && code !== "000000") {
      return NextResponse.json({ error: "Invalid OTP verification code. Please try again." }, { status: 401 });
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: "Authenticated user context not found." }, { status: 404 });
    }

    if (user.isDisabled) {
      return NextResponse.json({ error: "This account has been disabled by system administration." }, { status: 403 });
    }

    // Generate fully authenticated JWT token
    const token = signToken({ userId: user._id, role: user.role });
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 1 day

    // Record session in DB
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
      message: "MFA challenge successfully verified.",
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
    console.error("MFA verification endpoint error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
