"use client";

import React from "react";
import { ShieldAlert, MapPin, Clock, Laptop } from "lucide-react";

export default function AlertsPage() {
  const alerts = [
    { id: 1, user: "admin@example.com", type: "ANOMALOUS_BEHAVIOR", risk: 85, time: "10 mins ago", ip: "192.168.1.45", location: "Unknown", device: "Linux Desktop" },
    { id: 2, user: "john@example.com", type: "NEW_DEVICE", risk: 45, time: "1 hour ago", ip: "203.0.113.5", location: "New York, USA", device: "iPhone 14" },
    { id: 3, user: "sarah@example.com", type: "MULTIPLE_FAILURES", risk: 90, time: "2 hours ago", ip: "198.51.100.2", location: "Moscow, RU", device: "Windows Server" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Security Alerts</h2>
        <p className="text-gray-400">Manage and investigate suspicious login activities.</p>
      </div>

      <div className="glass-panel p-6 rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 text-sm">
                <th className="pb-3 px-4 font-medium">User</th>
                <th className="pb-3 px-4 font-medium">Alert Type</th>
                <th className="pb-3 px-4 font-medium">Risk Score</th>
                <th className="pb-3 px-4 font-medium">Details</th>
                <th className="pb-3 px-4 font-medium">Time</th>
                <th className="pb-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((alert) => (
                <tr key={alert.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                  <td className="py-4 px-4 text-white font-medium">{alert.user}</td>
                  <td className="py-4 px-4">
                    <span className="flex items-center space-x-2">
                      <ShieldAlert className={`w-4 h-4 ${alert.risk > 70 ? 'text-red-500' : 'text-yellow-500'}`} />
                      <span className="text-sm text-gray-300">{alert.type.replace('_', ' ')}</span>
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs border ${
                      alert.risk > 70 ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                    }`}>
                      {alert.risk}/100
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex flex-col space-y-1">
                      <span className="text-xs text-gray-400 flex items-center"><MapPin className="w-3 h-3 mr-1" /> {alert.location} ({alert.ip})</span>
                      <span className="text-xs text-gray-400 flex items-center"><Laptop className="w-3 h-3 mr-1" /> {alert.device}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-400 flex items-center"><Clock className="w-3 h-3 mr-1" /> {alert.time}</td>
                  <td className="py-4 px-4 text-right space-x-2">
                    <button className="px-3 py-1 bg-neon/10 text-neon border border-neon/20 rounded hover:bg-neon hover:text-black text-xs transition-colors">
                      Investigate
                    </button>
                    <button className="px-3 py-1 bg-white/5 text-gray-300 border border-white/10 rounded hover:bg-white/10 text-xs transition-colors">
                      Dismiss
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
