"use client";

import React from "react";
import { Shield, ShieldAlert, Activity, Users } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const mockData = [
  { time: "00:00", logins: 120, threats: 2 },
  { time: "04:00", logins: 80, threats: 1 },
  { time: "08:00", logins: 350, threats: 15 },
  { time: "12:00", logins: 500, threats: 5 },
  { time: "16:00", logins: 450, threats: 8 },
  { time: "20:00", logins: 200, threats: 3 },
];

export default function DashboardOverview() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">System Overview</h2>
        <p className="text-gray-400">Real-time monitoring of login behavior and anomaly detection.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-neon"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-400 text-sm">Total Logins (24h)</p>
              <h3 className="text-3xl font-bold text-white mt-2">1,700</h3>
            </div>
            <div className="p-3 bg-neon-dim rounded-lg">
              <Activity className="w-6 h-6 text-neon" />
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-400 text-sm">Active Threats</p>
              <h3 className="text-3xl font-bold text-white mt-2">34</h3>
            </div>
            <div className="p-3 bg-red-500/20 rounded-lg">
              <ShieldAlert className="w-6 h-6 text-red-500" />
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-400 text-sm">Protected Users</p>
              <h3 className="text-3xl font-bold text-white mt-2">12,450</h3>
            </div>
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <Users className="w-6 h-6 text-blue-500" />
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-purple-500"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-400 text-sm">System Health</p>
              <h3 className="text-3xl font-bold text-white mt-2">99.9%</h3>
            </div>
            <div className="p-3 bg-purple-500/20 rounded-lg">
              <Shield className="w-6 h-6 text-purple-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="glass-panel p-6 rounded-xl">
        <h3 className="text-lg font-bold text-white mb-6">Login Traffic & Threat Detection</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
              <XAxis dataKey="time" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff' }}
                itemStyle={{ color: '#fff' }}
              />
              <Line type="monotone" dataKey="logins" stroke="#84cc16" strokeWidth={2} dot={false} name="Total Logins" />
              <Line type="monotone" dataKey="threats" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444' }} name="Detected Threats" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Alerts List */}
      <div className="glass-panel p-6 rounded-xl">
        <h3 className="text-lg font-bold text-white mb-4">Recent Security Alerts</h3>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border border-white/5 hover:bg-gray-800 transition-colors">
              <div className="flex items-center space-x-4">
                <div className="p-2 bg-red-500/20 rounded-full">
                  <ShieldAlert className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Anomalous Behavior Detected</h4>
                  <p className="text-xs text-gray-400">User: admin@example.com • Location: Unknown IP</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-gray-500 block mb-1">10 mins ago</span>
                <span className="px-2 py-1 bg-red-500/10 text-red-500 border border-red-500/20 text-xs rounded-full">High Risk</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
