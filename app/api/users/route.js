import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import LoginLog from "@/models/LoginLog";
import { getSession } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function GET(req) {
  try {
    await dbConnect();
    const session = getSession(req);
    if (!session || session.role?.toLowerCase() !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (userId) {
      const logs = await LoginLog.find({ userId }).sort({ timestamp: -1 }).limit(30);
      return NextResponse.json({ logs });
    }

    const users = await User.find().select("-passwordHash").sort({ createdAt: -1 });
    return NextResponse.json({ users });
  } catch (error) {
    console.error("User management GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await dbConnect();
    const session = getSession(req);
    if (!session || session.role?.toLowerCase() !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
    }

    const { userId, role, isDisabled, password } = await req.json();
    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const updateFields = {};
    if (role !== undefined) updateFields.role = role;
    
    if (isDisabled !== undefined) {
      updateFields.isDisabled = isDisabled;
      if (isDisabled === false) {
        updateFields.loginAttempts = 0;
        updateFields.lockUntil = null;
      }
    }
    
    if (password !== undefined && password !== "") {
      const salt = await bcrypt.genSalt(10);
      updateFields.passwordHash = await bcrypt.hash(password, salt);
      updateFields.loginAttempts = 0;
      updateFields.lockUntil = null;
    }

    const user = await User.findByIdAndUpdate(userId, updateFields, { new: true }).select("-passwordHash");
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ 
      message: "User account updated successfully", 
      user 
    });
  } catch (error) {
    console.error("User management PUT error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

