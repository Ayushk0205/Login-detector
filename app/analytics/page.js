"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";
import { TrendingUp, Percent, ShieldCheck, Activity } from "lucide-react";

export default function AnalyticsPage() {
  const [timeframe] = useState("7 Days");

  const trendData = [
    { name: "Mon", Logins: 140, Anomalies: 2 },
    { name: "Tue", Logins: 185, Anomalies: 5 },
    { name: "Wed", Logins: 210, Anomalies: 1 },
    { name: "Thu", Logins: 160, Anomalies: 8 },
    { name: "Fri", Logins: 245, Anomalies: 4 },
    { name: "Sat", Logins: 120, Anomalies: 0 },
    { name: "Sun", Logins: 95,  Anomalies: 3 }
  ];

  const distributionData = [
    { range: "0-20% Risk", count: 840, fill: "#818cf8" },
    { range: "21-40% Risk", count: 120, fill: "#6366f1" },
    { range: "41-60% Risk", count: 45,  fill: "#fbbf24" },
    { range: "61-80% Risk", count: 15,  fill: "#f59e0b" },
    { range: "81-100% Risk", count: 8,   fill: "#ef4444" }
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
            Selected Range: {timeframe}
          </span>
        </div>

        {/* Analytics stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: "Total Authentications", value: "1,155", desc: "+14% vs previous week", icon: Activity, color: "text-indigo-400" },
            { label: "Anomalies Blocked", value: "22", desc: "4 high threat, 18 suspicious", icon: Percent, color: "text-red-400" },
            { label: "Risk Mitigation Rate", value: "100.0%", desc: "0 breach events logged", icon: ShieldCheck, color: "text-indigo-500" },
            { label: "Average Risk Metric", value: "12.4%", desc: "-2.1% lower than average", icon: TrendingUp, color: "text-indigo-400" }
          ].map((stat, i) => (
            <div key={i} className="glass-panel p-5 rounded-2xl border-white/[0.08] hover:border-indigo-500/20 transition-all group">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{stat.label}</span>
                <stat.icon className={`w-4.5 h-4.5 ${stat.color} group-hover:scale-110 transition-transform`} />
              </div>
              <div className="mt-2.5">
                <span className="text-2xl font-bold text-white tracking-tight">{stat.value}</span>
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
