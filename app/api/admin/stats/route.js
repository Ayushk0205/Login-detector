import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import LoginLog from "@/models/LoginLog";
import Session from "@/models/Session";
import { getSession } from "@/lib/auth";

export async function GET(req) {
  try {
    await dbConnect();
    const session = getSession(req);
    if (!session || session.role?.toLowerCase() !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
    }

    const totalUsers = await User.countDocuments();
    
    // Total suspicious: riskScore > 35 or status is CHALLENGED/BLOCKED
    const totalSuspicious = await LoginLog.countDocuments({
      $or: [
        { riskScore: { $gt: 35 } },
        { status: { $in: ["CHALLENGED", "BLOCKED"] } }
      ]
    });

    const activeSessions = await Session.countDocuments({
      isValid: true,
      expiresAt: { $gt: new Date() }
    });

    // Threat trends: last 7 days daily counts
    const startOfPast7Days = new Date();
    startOfPast7Days.setDate(startOfPast7Days.getDate() - 7);
    startOfPast7Days.setHours(0, 0, 0, 0);

    const logs = await LoginLog.find({ timestamp: { $gte: startOfPast7Days } }).sort({ timestamp: 1 });

    // Group logs by day for charts
    const dailyData = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateString = d.toLocaleDateString("en-US", { weekday: "short" }); // e.g. "Mon"
      dailyData[dateString] = { name: dateString, success: 0, failed: 0, blocked: 0, avgRisk: 0, riskSum: 0, count: 0 };
    }

    logs.forEach(log => {
      const day = new Date(log.timestamp).toLocaleDateString("en-US", { weekday: "short" });
      if (dailyData[day]) {
        if (log.status === "SUCCESS") dailyData[day].success++;
        else if (log.status === "FAILED") dailyData[day].failed++;
        else if (log.status === "BLOCKED") dailyData[day].blocked++;
        else if (log.status === "CHALLENGED") dailyData[day].failed++; // Treat challenged as failed/suspicious for charts
        
        dailyData[day].riskSum += log.riskScore || 0;
        dailyData[day].count++;
      }
    });

    const riskTrends = Object.values(dailyData).map(d => ({
      name: d.name,
      avgRisk: d.count > 0 ? Math.round(d.riskSum / d.count) : 0,
      attempts: d.count
    }));

    const loginActivity = Object.values(dailyData).map(d => ({
      name: d.name,
      Success: d.success,
      Failed: d.failed,
      Blocked: d.blocked
    }));

    // Heatmap / Countries
    const allLogsForHeatmap = await LoginLog.find({ timestamp: { $gte: startOfPast7Days } }).select("location riskScore status");
    const countryData = {};
    allLogsForHeatmap.forEach(log => {
      const country = log.location?.country || "Unknown Country";
      if (!countryData[country]) {
        countryData[country] = { name: country, value: 0, blocked: 0, avgRisk: 0, riskSum: 0, count: 0 };
      }
      countryData[country].value++;
      if (log.status === "BLOCKED") countryData[country].blocked++;
      countryData[country].riskSum += log.riskScore || 0;
      countryData[country].count++;
    });

    const heatmap = Object.values(countryData).map(c => ({
      country: c.name,
      attempts: c.value,
      blocked: c.blocked,
      avgRisk: c.count > 0 ? Math.round(c.riskSum / c.count) : 0
    })).sort((a, b) => b.attempts - a.attempts);

    return NextResponse.json({
      stats: {
        totalUsers,
        totalSuspicious,
        activeSessions,
        systemHealth: {
          coreApi: "Healthy",
          fastApiMl: "Operational",
          database: "Connected",
        }
      },
      charts: {
        riskTrends,
        loginActivity,
        heatmap
      }
    });
  } catch (error) {
    console.error("Admin stats API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
