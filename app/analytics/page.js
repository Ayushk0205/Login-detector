"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";
import { TrendingUp, Percent, ShieldCheck, Activity } from "lucide-react";

export default function AnalyticsPage() {
  const [mounted, setMounted] = React.useState(false);
  const [loading, setLoading] = useState(true);
  const [trendData, setTrendData] = useState([]);
  const [distributionData, setDistributionData] = useState([
    { range: "0-20% Risk", count: 0, fill: "#818cf8" },
    { range: "21-40% Risk", count: 0, fill: "#6366f1" },
    { range: "41-60% Risk", count: 0, fill: "#fbbf24" },
    { range: "61-80% Risk", count: 0, fill: "#f59e0b" },
    { range: "81-100% Risk", count: 0, fill: "#ef4444" }
  ]);
  const [stats, setStats] = useState({
    totalAuthentications: "—",
    anomaliesBlocked: "—",
    highThreats: "—",
    avgRiskMetric: "—",
    riskChange: "—"
  });

  useEffect(() => {
    setMounted(true);
    const fetchAnalytics = async () => {
      try {
        const res = await fetch("/api/analytics");
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            setTrendData(data.trendData);
            setDistributionData(data.distributionData);
            setStats(data.stats);
          }
        }
      } catch (err) {
        console.error("Analytics fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (!mounted) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh] text-gray-500 text-xs">
          <span className="animate-pulse">Loading analytics visualization...</span>
        </div>
      </DashboardLayout>
    );
  }

  const statCards = [
    {
      label: "Total Authentications",
      value: stats.totalAuthentications?.toLocaleString?.() ?? stats.totalAuthentications,
      desc: "All-time login events recorded",
      icon: Activity,
      color: "text-indigo-400"
    },
    {
      label: "Anomalies Blocked",
      value: stats.anomaliesBlocked?.toLocaleString?.() ?? stats.anomaliesBlocked,
      desc: `${stats.highThreats ?? "—"} high threat, rest suspicious`,
      icon: Percent,
      color: "text-red-400"
    },
    {
      label: "Risk Mitigation Rate",
      value: stats.totalAuthentications > 0
        ? `${(100 - (stats.anomaliesBlocked / stats.totalAuthentications) * 100).toFixed(1)}%`
        : "100.0%",
      desc: "Events resolved without breach",
      icon: ShieldCheck,
      color: "text-indigo-500"
    },
    {
      label: "Average Risk Metric",
      value: stats.avgRiskMetric,
      desc: stats.riskChange,
      icon: TrendingUp,
      color: "text-indigo-400"
    }
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 text-white max-w-6xl mx-auto">
        <div className="flex justify-between items-center border-b border-white/[0.06] pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white select-none">Behavior Security Analytics</h1>
            <p className="text-gray-500 text-xs mt-1">High-fidelity visualization modeling authentication patterns, anomaly volumes, and risk clusters.</p>
          </div>
          <span className="px-3 py-1 bg-white/[0.03] border border-white/[0.06] rounded-xl text-[11px] font-semibold text-gray-400">
            {loading ? "Syncing..." : "Live • Last 7 Days"}
          </span>
        </div>

        {/* Analytics stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, i) => (
            <div key={i} className="glass-panel p-5 rounded-2xl border-white/[0.08] hover:border-indigo-500/20 transition-all group">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{stat.label}</span>
                <stat.icon className={`w-4.5 h-4.5 ${stat.color} group-hover:scale-110 transition-transform`} />
              </div>
              <div className="mt-2.5">
                <span className={`text-2xl font-bold text-white tracking-tight ${loading ? "animate-pulse text-gray-600" : ""}`}>
                  {loading ? "..." : stat.value}
                </span>
                <p className="text-[10px] text-gray-500 mt-1">{stat.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts block */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Login Trend Chart */}
          <div className="glass-panel p-6 rounded-2xl border-white/[0.08]">
            <h3 className="text-sm font-semibold text-white mb-4 tracking-tight">Access Trend vs Threat Anomalies</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorLogins" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#818cf8" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="name" stroke="#6b7280" fontSize={10} tickLine={false} />
                  <YAxis stroke="#6b7280" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: "#0d0f17", borderColor: "rgba(255,255,255,0.08)", color: "#fff" }} />
                  <Area type="monotone" dataKey="Logins" stroke="#818cf8" strokeWidth={2} fillOpacity={1} fill="url(#colorLogins)" name="Accesses" />
                  <Area type="monotone" dataKey="Anomalies" stroke="#ef4444" strokeWidth={1.5} fillOpacity={0} name="Anomalies" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Anomaly Distribution */}
          <div className="glass-panel p-6 rounded-2xl border-white/[0.08]">
            <h3 className="text-sm font-semibold text-white mb-4 tracking-tight">Model Risk Cluster Distribution</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distributionData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="range" stroke="#6b7280" fontSize={10} tickLine={false} />
                  <YAxis stroke="#6b7280" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: "#0d0f17", borderColor: "rgba(255,255,255,0.08)", color: "#fff" }} />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} name="Logins">
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
