import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { sendVerificationOTP } from "@/services/emailService";

export async function POST(req) {
  try {
    await dbConnect();
    const { email, password, name } = await req.json();

    if (!email || !password || !name) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      // If user exists but is not verified, we can regenerate OTP and send it
      if (!existingUser.isVerified) {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        existingUser.otpCode = otp;
        existingUser.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        
        // If they updated password/name, let's update them too
        const salt = await bcrypt.genSalt(10);
        existingUser.passwordHash = await bcrypt.hash(password, salt);
        existingUser.name = name;
        
        await existingUser.save();
        await sendVerificationOTP(email, otp);

        return NextResponse.json({
          status: "PENDING_VERIFICATION",
          email: existingUser.email,
          message: "Account already exists but is unverified. A new verification OTP has been sent."
        }, { status: 200 });
      }

      return NextResponse.json({ error: "User already exists" }, { status: 400 });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const user = await User.create({
      email,
      passwordHash,
      name,
      isVerified: false,
      otpCode: otp,
      otpExpires,
    });

    await sendVerificationOTP(email, otp);

    return NextResponse.json({
      status: "PENDING_VERIFICATION",
      email: user.email,
      message: "Registration successful. A verification OTP has been sent to your email."
    }, { status: 200 });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

