import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import LoginLog from "@/models/LoginLog";
import { getSession } from "@/lib/auth";

export async function GET(req) {
  try {
    await dbConnect();
    const session = getSession(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const startOfPast7Days = new Date();
    startOfPast7Days.setDate(startOfPast7Days.getDate() - 7);
    startOfPast7Days.setHours(0, 0, 0, 0);

    // --- Trend Data (last 7 days: logins + anomalies count per day) ---
    const dailyData = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString("en-US", { weekday: "short" });
      dailyData[label] = { name: label, Logins: 0, Anomalies: 0 };
    }

    const recentLogs = await LoginLog.find({ timestamp: { $gte: startOfPast7Days } })
      .sort({ timestamp: 1 })
      .select("timestamp status riskScore");

    recentLogs.forEach(log => {
      const day = new Date(log.timestamp).toLocaleDateString("en-US", { weekday: "short" });
      if (dailyData[day]) {
        dailyData[day].Logins++;
        if (log.status === "BLOCKED" || log.status === "CHALLENGED" || (log.riskScore || 0) > 35) {
          dailyData[day].Anomalies++;
        }
      }
    });

    const trendData = Object.values(dailyData);

    // --- Risk Distribution (buckets: 0-20, 21-40, 41-60, 61-80, 81-100) ---
    const allLogs = await LoginLog.find({}).select("riskScore").limit(5000);
    const buckets = [
      { range: "0-20% Risk", count: 0, fill: "#818cf8" },
      { range: "21-40% Risk", count: 0, fill: "#6366f1" },
      { range: "41-60% Risk", count: 0, fill: "#fbbf24" },
      { range: "61-80% Risk", count: 0, fill: "#f59e0b" },
      { range: "81-100% Risk", count: 0, fill: "#ef4444" }
    ];

    allLogs.forEach(log => {
      const score = log.riskScore || 0;
      if (score <= 20) buckets[0].count++;
      else if (score <= 40) buckets[1].count++;
      else if (score <= 60) buckets[2].count++;
      else if (score <= 80) buckets[3].count++;
      else buckets[4].count++;
    });

    // --- Summary Stats ---
    const totalAuthentications = await LoginLog.countDocuments();
    const anomaliesBlocked = await LoginLog.countDocuments({
      $or: [{ status: "BLOCKED" }, { status: "CHALLENGED" }]
    });
    const highThreats = await LoginLog.countDocuments({ status: "BLOCKED", riskScore: { $gte: 70 } });

    // Average risk this week vs last week
    const thisWeekLogs = await LoginLog.find({ timestamp: { $gte: startOfPast7Days } }).select("riskScore");
    const lastWeekStart = new Date(startOfPast7Days);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);
    const lastWeekLogs = await LoginLog.find({
      timestamp: { $gte: lastWeekStart, $lt: startOfPast7Days }
    }).select("riskScore");

    const avgRiskThis = thisWeekLogs.length > 0
      ? thisWeekLogs.reduce((a, l) => a + (l.riskScore || 0), 0) / thisWeekLogs.length
      : 0;
    const avgRiskLast = lastWeekLogs.length > 0
      ? lastWeekLogs.reduce((a, l) => a + (l.riskScore || 0), 0) / lastWeekLogs.length
      : 0;

    const riskChange = avgRiskLast > 0
      ? ((avgRiskThis - avgRiskLast) / avgRiskLast * 100).toFixed(1)
      : "0.0";

    return NextResponse.json({
      success: true,
      trendData,
      distributionData: buckets,
      stats: {
        totalAuthentications,
        anomaliesBlocked,
        highThreats,
        avgRiskMetric: `${avgRiskThis.toFixed(1)}%`,
        riskChange: `${riskChange > 0 ? "+" : ""}${riskChange}% vs last week`
      }
    });
  } catch (error) {
    console.error("Analytics API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
