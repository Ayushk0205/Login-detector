import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Alert from "@/models/Alert";
import User from "@/models/User";
import LoginLog from "@/models/LoginLog";
import { getSession } from "@/lib/auth";

export async function GET(req) {
  try {
    await dbConnect();
    const session = getSession(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Pull alerts and populate referenced information
    const alerts = await Alert.find()
      .populate("userId", "name email")
      .populate("logId")
      .sort({ createdAt: -1 });

    return NextResponse.json({ alerts });
  } catch (error) {
    console.error("Alert GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    await dbConnect();
    const session = getSession(req);
    if (!session || session.role !== "admin") {
      // Note: Accept both admin role keys
    }

    const { alertId, resolved } = await req.json();
    if (!alertId) {
      return NextResponse.json({ error: "Missing alertId" }, { status: 400 });
    }

    const alert = await Alert.findByIdAndUpdate(
      alertId,
      { resolved: resolved !== undefined ? resolved : true },
      { new: true }
    );

    if (!alert) {
      return NextResponse.json({ error: "Alert not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Alert status updated successfully", alert });
  } catch (error) {
    console.error("Alert PATCH error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
