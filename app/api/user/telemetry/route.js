import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import LoginLog from "@/models/LoginLog";
import Device from "@/models/Device";
import { getSession } from "@/lib/auth";

export async function GET(req) {
  try {
    await dbConnect();
    const session = getSession(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.id;

    // 1. Fetch user data
    const userDoc = await User.findById(userId).select("-passwordHash");
    if (!userDoc) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 2. Fetch login logs for user (limit to 100 for telemetry)
    const logs = await LoginLog.find({ userId }).sort({ timestamp: -1 }).limit(100);

    // 3. Compute active efficiency/trust score: 100 - average(riskScore)
    let avgRiskScore = 0;
    if (logs.length > 0) {
      const sumRisk = logs.reduce((acc, log) => acc + (log.riskScore || 0), 0);
      avgRiskScore = Math.round(sumRisk / logs.length);
    }
    const trustPercentage = Math.max(0, 100 - avgRiskScore);

    // 4. Group recent activities
    const recentActivities = logs.slice(0, 5).map((log, index) => {
      const isRisk = log.riskScore > 35 || log.status === "BLOCKED" || log.status === "CHALLENGED";
      const timeStr = new Date(log.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
      const dateStr = new Date(log.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      
      let title = `Login from ${log.browser || "Unknown Browser"}`;
      if (log.status === "BLOCKED") title = "Anomalous Login Blocked";
      else if (log.status === "CHALLENGED") title = "Identity Verification Prompt";
      else if (log.status === "FAILED") title = "Failed Password Attempt";

      return {
        id: log._id.toString(),
        title,
        type: isRisk ? "risk" : "trust",
        detail: `${dateStr} • ${timeStr} (${log.location?.city || "Unknown City"})`,
        value: isRisk ? `-${log.riskScore || 25} Risk` : `+10 Trust`,
        browser: log.browser || "unknown"
      };
    });

    // 5. Group login trends (spline wave) and frequency (weekly ratio)
    // We get last 7 days metrics
    const dailyData = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayLabel = d.toLocaleDateString("en-US", { weekday: "short" });
      dailyData[dayLabel] = { month: dayLabel, name: dayLabel, logins: 0, trustRate: 100, regular: 0, suspicious: 0, riskSum: 0, count: 0 };
    }

    const past7DaysLogs = logs.filter(log => {
      const logDate = new Date(log.timestamp);
      const limitDate = new Date();
      limitDate.setDate(limitDate.getDate() - 7);
      return logDate >= limitDate;
    });

    past7DaysLogs.forEach(log => {
      const dayLabel = new Date(log.timestamp).toLocaleDateString("en-US", { weekday: "short" });
      if (dailyData[dayLabel]) {
        dailyData[dayLabel].logins++;
        const isSuspicious = log.riskScore > 35 || log.status === "BLOCKED" || log.status === "CHALLENGED";
        if (isSuspicious) {
          dailyData[dayLabel].suspicious++;
        } else {
          dailyData[dayLabel].regular++;
        }
        dailyData[dayLabel].riskSum += log.riskScore || 0;
        dailyData[dayLabel].count++;
      }
    });

    // Map daily data to recharts arrays
    const trendData = Object.values(dailyData).map(d => ({
      month: d.month,
      logins: d.logins,
      trustRate: d.count > 0 ? Math.max(0, 100 - Math.round(d.riskSum / d.count)) : 100
    }));

    const frequencyData = Object.values(dailyData).map(d => ({
      name: d.name,
      regular: d.regular,
      suspicious: d.suspicious
    }));

    // 6. Find last suspicious/anomalous attempt
    const lastSuspiciousLog = logs.find(log => log.riskScore > 35 || log.status === "BLOCKED" || log.status === "CHALLENGED");
    
    let lastSuspicious = null;
    if (lastSuspiciousLog) {
      const formattedDate = new Date(lastSuspiciousLog.timestamp).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
      lastSuspicious = {
        title: lastSuspiciousLog.reasons?.[0] || "Suspicious Device/Geo Profiling",
        detail: `${lastSuspiciousLog.location?.city || "Unknown City"}, ${lastSuspiciousLog.location?.country || "US"} (${lastSuspiciousLog.ipAddress || "::1"})`,
        riskScore: lastSuspiciousLog.riskScore || 40,
        status: lastSuspiciousLog.status,
        timestamp: formattedDate
      };
    }

    // 7. Get trusted devices
    const devices = await Device.find({ userId }).sort({ lastUsedAt: -1 });
    const trustedDevices = devices.map(d => {
      const timeDiff = Date.now() - new Date(d.lastUsedAt).getTime();
      let statusStr = "Active now";
      if (timeDiff > 1000 * 60 * 60) {
        statusStr = `${Math.round(timeDiff / (1000 * 60 * 60))} hours ago`;
      } else if (timeDiff > 1000 * 60) {
        statusStr = `${Math.round(timeDiff / (1000 * 60))} minutes ago`;
      }
      return {
        name: `${d.os || "OS"} (${d.browser || "Browser"})`,
        status: statusStr,
        isMobile: d.deviceType?.toLowerCase() === "mobile" || d.deviceType?.toLowerCase() === "smartphone"
      };
    });

    // 8. Sparkline risk trend over past 7 days
    const sparklineData = Object.values(dailyData).map((d, index) => ({
      day: index + 1,
      risk: d.count > 0 ? Number((d.riskSum / d.count / 10).toFixed(1)) : 0
    }));

    // Compute aggregate risk percentage change
    const currentWeekRisk = past7DaysLogs.reduce((acc, log) => acc + (log.riskScore || 0), 0);
    const prevWeekLogs = logs.filter(log => {
      const logDate = new Date(log.timestamp);
      const minDate = new Date();
      minDate.setDate(minDate.getDate() - 14);
      const maxDate = new Date();
      maxDate.setDate(maxDate.getDate() - 7);
      return logDate >= minDate && logDate < maxDate;
    });
    const prevWeekRisk = prevWeekLogs.reduce((acc, log) => acc + (log.riskScore || 0), 0);
    
    let riskChangePercent = 0;
    if (prevWeekRisk > 0) {
      riskChangePercent = Math.round(((currentWeekRisk - prevWeekRisk) / prevWeekRisk) * 100);
    }

    return NextResponse.json({
      success: true,
      user: {
        name: userDoc.name,
        email: userDoc.email,
        role: userDoc.role
      },
      trustPercentage,
      recentActivities,
      trendData,
      frequencyData,
      lastSuspicious,
      trustedDevices,
      sparklineData,
      riskIndex: Number((avgRiskScore / 10).toFixed(1)),
      riskChangePercent
    });
  } catch (error) {
    console.error("Telemetry fetch error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
