"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { CheckCircle2, XCircle, ShieldAlert, ShieldCheck, MapPin, Laptop, Clock, Search, Filter } from "lucide-react";

export default function LoginHistoryPage() {
  const [logs, setLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("ALL"); // ALL, TODAY, WEEK, MONTH
  const [suspiciousOnly, setSuspiciousOnly] = useState(false);
  const [deviceFilter, setDeviceFilter] = useState("ALL"); // ALL, desktop, mobile

  useEffect(() => {
    let currentUserEmail = "user@secguard.com";
    let currentUserRole = "user";
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        const u = JSON.parse(stored);
        currentUserEmail = u.email;
        currentUserRole = u.role;
      }
    } catch (e) {
      console.error(e);
    }

    const mockLogs = [
      { id: 1, user: "admin@secguard.com", ip: "192.168.1.10", browser: "Chrome 120.0", os: "macOS", deviceType: "desktop", status: "SUCCESS", risk: 8, location: "New York, US", time: "10 mins ago", dateRange: "TODAY" },
      { id: 2, user: "admin@secguard.com", ip: "45.132.8.20", browser: "Firefox 119.0", os: "Linux", deviceType: "desktop", status: "CHALLENGED", risk: 42, location: "London, UK", time: "1 hour ago", dateRange: "TODAY" },
      { id: 3, user: "hacker@evil.com", ip: "185.220.101.5", browser: "Unknown Browser", os: "Unknown OS", deviceType: "desktop", status: "FAILED", risk: 95, location: "Unknown City", time: "3 hours ago", dateRange: "TODAY" },
      { id: 4, user: "user@secguard.com", ip: "203.0.113.8", browser: "Safari Mobile", os: "iOS Phone", deviceType: "mobile", status: "SUCCESS", risk: 12, location: "San Francisco, US", time: "5 hours ago", dateRange: "TODAY" },
      { id: 5, user: "admin@secguard.com", ip: "98.54.21.32", browser: "Edge 120", os: "Windows 11", deviceType: "desktop", status: "BLOCKED", risk: 85, location: "Tokyo, JP", time: "1 day ago", dateRange: "WEEK" },
      { id: 6, user: "admin@secguard.com", ip: "82.165.44.12", browser: "Chrome 120.0", os: "Windows 11", deviceType: "desktop", status: "SUCCESS", risk: 15, location: "Berlin, DE", time: "3 days ago", dateRange: "WEEK" },
      { id: 7, user: "user@secguard.com", ip: "102.13.56.88", browser: "Chrome Mobile", os: "Android OS", deviceType: "mobile", status: "SUCCESS", risk: 5, location: "Paris, FR", time: "12 days ago", dateRange: "MONTH" }
    ];

    if (currentUserRole !== "admin") {
      setLogs(mockLogs.filter(log => log.user === currentUserEmail));
    } else {
      setLogs(mockLogs);
    }
  }, []);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) || 
      log.ip.includes(searchTerm) || 
      log.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.browser.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.os.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesStatus = statusFilter === "ALL" || log.status === statusFilter;
    const matchesDate = dateFilter === "ALL" || log.dateRange === dateFilter || (dateFilter === "WEEK" && log.dateRange === "TODAY") || (dateFilter === "MONTH" && (log.dateRange === "TODAY" || log.dateRange === "WEEK"));
    const matchesDevice = deviceFilter === "ALL" || log.deviceType === deviceFilter;
    const matchesSuspicious = !suspiciousOnly || log.risk > 50;

    return matchesSearch && matchesStatus && matchesDate && matchesDevice && matchesSuspicious;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6 text-white max-w-6xl mx-auto">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white select-none">Authentication Log History</h1>
          <p className="text-gray-500 text-xs mt-1">Audit log of all login requests, typing telemetry, browser fingerprints, and ML decisions.</p>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-col space-y-4 bg-white/[0.01] border border-white/[0.04] p-5 rounded-2xl backdrop-blur-md">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
              <input 
                type="text"
                placeholder="Search IP, location, browser..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#0d0f17]/60 border border-white/[0.08] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 transition-colors"
              />
            </div>

            {/* Quick Checkbox: Suspicious Only */}
            <div className="flex items-center space-x-2.5 w-full md:w-auto">
              <input 
                type="checkbox"
                id="suspicious-only-check"
                checked={suspiciousOnly}
                onChange={(e) => setSuspiciousOnly(e.target.checked)}
                className="w-4.5 h-4.5 rounded border-white/[0.12] bg-[#0d0f17] text-indigo-600 focus:ring-indigo-500 focus:ring-offset-gray-900 focus:ring-2 cursor-pointer"
              />
              <label htmlFor="suspicious-only-check" className="text-xs font-semibold text-gray-300 hover:text-white cursor-pointer select-none">
                Show Suspicious Only (Risk &gt; 50%)
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/[0.04]">
            {/* Status Filter */}
            <div className="flex flex-col space-y-1.5">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Event Status</span>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-[#0d0f17]/60 border border-white/[0.08] rounded-xl px-4 py-2.5 text-xs text-gray-300 focus:outline-none focus:border-indigo-500/50 cursor-pointer w-full"
              >
                <option value="ALL">All Statuses</option>
                <option value="SUCCESS">Success Only</option>
                <option value="FAILED">Failed Only</option>
                <option value="CHALLENGED">Challenged Only</option>
                <option value="BLOCKED">Blocked Only</option>
              </select>
            </div>

            {/* Date Preset Filter */}
            <div className="flex flex-col space-y-1.5">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Date Period</span>
              <select 
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="bg-[#0d0f17]/60 border border-white/[0.08] rounded-xl px-4 py-2.5 text-xs text-gray-300 focus:outline-none focus:border-indigo-500/50 cursor-pointer w-full"
              >
                <option value="ALL">All Time</option>
                <option value="TODAY">Today Only</option>
                <option value="WEEK">Last 7 Days</option>
                <option value="MONTH">Last 30 Days</option>
              </select>
            </div>

            {/* Device Type Filter */}
            <div className="flex flex-col space-y-1.5">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Device Type</span>
              <select 
                value={deviceFilter}
                onChange={(e) => setDeviceFilter(e.target.value)}
                className="bg-[#0d0f17]/60 border border-white/[0.08] rounded-xl px-4 py-2.5 text-xs text-gray-300 focus:outline-none focus:border-indigo-500/50 cursor-pointer w-full"
              >
                <option value="ALL">All Device Types</option>
                <option value="desktop">Desktop Only</option>
                <option value="mobile">Mobile Only</option>
              </select>
            </div>
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="glass-panel p-6 rounded-2xl border-white/[0.08] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.06] text-gray-500 text-xs font-semibold uppercase tracking-wider">
                  <th className="pb-3 px-4">Time</th>
                  <th className="pb-3 px-4">IP Address</th>
                  <th className="pb-3 px-4">Location</th>
                  <th className="pb-3 px-4">Device</th>
                  <th className="pb-3 px-4">Browser</th>
                  <th className="pb-3 px-4">Status</th>
                  <th className="pb-3 px-4 text-right">Risk Level</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-gray-500 text-xs">No matching authentication logs found.</td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors group">
                      <td className="py-4 px-4 text-white text-xs font-semibold">
                        <span className="flex items-center">
                          <Clock className="w-3.5 h-3.5 mr-2 text-gray-500" />
                          {log.time}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-300 text-xs font-mono">{log.ip}</td>
                      <td className="py-4 px-4 text-gray-300 text-xs">
                        <span className="flex items-center">
                          <MapPin className="w-3.5 h-3.5 mr-1.5 text-indigo-400/70" />
                          {log.location}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-300 text-xs font-medium">
                        <span className="flex items-center">
                          <Laptop className="w-3.5 h-3.5 mr-1.5 text-gray-500" />
                          {log.os}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-400 text-xs">{log.browser}</td>
                      <td className="py-4 px-4">
                        <span className="flex items-center space-x-1.5">
                          {log.status === "SUCCESS" && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
                          {log.status === "FAILED" && <XCircle className="w-4 h-4 text-red-500" />}
                          {log.status === "CHALLENGED" && <ShieldAlert className="w-4 h-4 text-yellow-400" />}
                          {log.status === "BLOCKED" && <ShieldAlert className="w-4 h-4 text-red-600 animate-pulse" />}
                          <span className={`text-xs font-semibold tracking-wide ${
                            log.status === "SUCCESS" ? "text-indigo-400" :
                            log.status === "FAILED" ? "text-red-500" :
                            log.status === "CHALLENGED" ? "text-yellow-400" : "text-red-600"
                          }`}>{log.status}</span>
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                          log.risk > 70 ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                          log.risk > 30 ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                          'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                        }`}>
                          {log.risk}%
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
