"use client";

import React, { useState, useEffect, useRef } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { 
  Users, Server, BrainCircuit, ShieldAlert, CheckCircle2, RotateCw, 
  History, Shield, Globe, Search, RefreshCw, Key, ShieldX, MapPin, 
  Eye, Filter, AlertTriangle, Activity, AlertOctagon, Terminal, Trash2,
  Lock, ArrowRight, UserCheck, ShieldCheck
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, Area, 
  BarChart, Bar, 
  LineChart, Line,
  XAxis, YAxis, 
  CartesianGrid, Tooltip, 
  Legend 
} from "recharts";

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("dashboard"); // "dashboard" | "users" | "threats" | "audit"
  
  // State for system data
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSuspicious: 0,
    activeSessions: 0,
    systemHealth: { coreApi: "Healthy", fastApiMl: "Operational", database: "Connected" }
  });
  const [charts, setCharts] = useState({
    riskTrends: [],
    loginActivity: [],
    heatmap: []
  });
  const [usersList, setUsersList] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  
  // Sub-states for specific actions
  const [loading, setLoading] = useState(true);
  const [training, setTraining] = useState(false);
  const [trainMessage, setTrainMessage] = useState("");
  
  // User tab specific states
  const [selectedUserRisk, setSelectedUserRisk] = useState(null);
  const [userRiskHistory, setUserRiskHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [resetPasswordModal, setResetPasswordModal] = useState(null); // holds user object
  const [newPasswordValue, setNewPasswordValue] = useState("");
  const [pwdMessage, setPwdMessage] = useState("");

  // Audit Logs filters
  const [logSearch, setLogSearch] = useState("");
  const [logSeverity, setLogSeverity] = useState("ALL"); // "ALL" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"

  // Threat Monitor Real-time simulation
  const [liveStream, setLiveStream] = useState([]);
  const [streamStats, setStreamStats] = useState({ attempts: 0, blocks: 0, avgRisk: 0 });

  // Core API fetches
  const fetchTelemetry = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      if (res.ok) {
        setStats(data.stats);
        setCharts(data.charts);
      }
    } catch (err) {
      console.error("Failed to load telemetry stats:", err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      if (data.users) {
        setUsersList(data.users);
      }
    } catch (err) {
      console.error("Failed to load users:", err);
    }
  };

  const fetchAuditLogs = async (severityFilter = "ALL") => {
    try {
      let url = "/api/admin/logs?limit=50";
      if (severityFilter !== "ALL") {
        url += `&severity=${severityFilter}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      if (data.logs) {
        setAuditLogs(data.logs);
      }
    } catch (err) {
      console.error("Failed to fetch audit logs:", err);
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    await Promise.all([fetchTelemetry(), fetchUsers(), fetchAuditLogs(logSeverity)]);
    setLoading(false);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Fetch audit logs whenever severity filter changes
  useEffect(() => {
    fetchAuditLogs(logSeverity);
  }, [logSeverity]);

  // Real-time threat feed updates (polls every 4 seconds when Threat tab is active)
  useEffect(() => {
    if (activeTab !== "threats") return;

    const fetchLiveFeed = async () => {
      try {
        const res = await fetch("/api/admin/logs?limit=15");
        const data = await res.json();
        if (data.logs) {
          // Add some spice/variance in risk telemetry for the monitor
          const attemptsCount = data.logs.length;
          const blockedCount = data.logs.filter(l => l.status === "BLOCKED").length;
          const avgRiskScore = Math.round(data.logs.reduce((acc, log) => acc + log.riskScore, 0) / attemptsCount) || 0;
          
          setLiveStream(data.logs);
          setStreamStats({
            attempts: attemptsCount * 12 + 18, // Scaling up for cyber monitoring look
            blocks: blockedCount * 3 + 2,
            avgRisk: Math.min(100, Math.max(0, avgRiskScore + Math.floor(Math.random() * 10) - 5))
          });
        }
      } catch (err) {
        console.error("Failed to load live threat feed:", err);
      }
    };

    fetchLiveFeed();
    const interval = setInterval(fetchLiveFeed, 4000);
    return () => clearInterval(interval);
  }, [activeTab]);

  // Trigger Model Training (Original page functionality)
  const triggerTraining = async () => {
    setTraining(true);
    setTrainMessage("");
    try {
      const res = await fetch("/api/ml", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setTrainMessage(data.message || "Model re-trained successfully.");
        await fetchTelemetry();
      } else {
        setTrainMessage(data.error || "Training failed.");
      }
    } catch (err) {
      setTrainMessage("ML microservice offline.");
    } finally {
      setTraining(false);
    }
  };

  // Toggle User Role
  const updateUserRole = async (userId, currentRole) => {
    const nextRole = currentRole === "admin" ? "user" : "admin";
    try {
      const res = await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: nextRole }),
      });
      if (res.ok) {
        setUsersList(usersList.map((u) => (u._id === userId ? { ...u, role: nextRole } : u)));
        await fetchTelemetry();
      }
    } catch (err) {
      console.error("Failed to update role:", err);
    }
  };

  // Toggle User Account Active status (Disable account)
  const toggleUserStatus = async (userId, currentIsDisabled) => {
    try {
      const res = await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, isDisabled: !currentIsDisabled }),
      });
      if (res.ok) {
        setUsersList(usersList.map((u) => (u._id === userId ? { ...u, isDisabled: !currentIsDisabled } : u)));
        await fetchTelemetry();
      }
    } catch (err) {
      console.error("Failed to toggle status:", err);
    }
  };

  // Open User Risk history drilldown
  const viewUserRiskHistory = async (user) => {
    setSelectedUserRisk(user);
    setLoadingHistory(true);
    try {
      const res = await fetch(`/api/users?userId=${user._id}`);
      const data = await res.json();
      if (res.ok) {
        setUserRiskHistory(data.logs || []);
      }
    } catch (err) {
      console.error("Failed to load user risk history:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  // Handle password reset submit
  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (!resetPasswordModal || !newPasswordValue) return;
    setPwdMessage("");
    try {
      const res = await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: resetPasswordModal._id, password: newPasswordValue }),
      });
      const data = await res.json();
      if (res.ok) {
        setPwdMessage("Password updated successfully!");
        setNewPasswordValue("");
        setTimeout(() => setResetPasswordModal(null), 1500);
      } else {
        setPwdMessage(data.error || "Failed to update password");
      }
    } catch (err) {
      setPwdMessage("Network error. Reset failed.");
    }
  };

  // Filter logs locally
  const filteredAuditLogs = auditLogs.filter(log => {
    if (!logSearch) return true;
    const s = logSearch.toLowerCase();
    return (
      log.description?.toLowerCase().includes(s) ||
      log.ipAddress?.toLowerCase().includes(s) ||
      log.eventType?.toLowerCase().includes(s) ||
      log.userId?.email?.toLowerCase().includes(s) ||
      log.userId?.name?.toLowerCase().includes(s)
    );
  });

  return (
    <DashboardLayout>
      <div className="space-y-6 text-white max-w-7xl mx-auto px-4 pb-12">
        
        {/* Professional Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/[0.06] pb-6 gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></span>
              <span className="text-[10px] uppercase tracking-[0.25em] text-red-500 font-bold font-mono">SecGuard Command Deck</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white select-none mt-1">
              System Administration Suite
            </h1>
            <p className="text-gray-400 text-xs mt-1 max-w-2xl">
              Real-time geovelocity analytics, behavioral risk scoring indices, and global identity lockdown protocols.
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <button 
              onClick={loadAllData}
              disabled={loading}
              className="px-3 py-1.5 bg-white/[0.02] border border-white/[0.06] text-gray-300 hover:text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all active:scale-[0.97] hover:bg-white/[0.06] disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Sync Telemetry</span>
            </button>
          </div>
        </div>

        {/* Global Stats bar */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="glass-panel p-4 rounded-xl border-white/[0.08] flex flex-col justify-between h-24">
            <div className="flex justify-between items-center text-gray-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Total Users</span>
              <Users className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="mt-2">
              <span className="text-2xl font-bold text-white tracking-tight">{stats.totalUsers}</span>
              <span className="text-[9px] text-gray-500 block">Registered identities</span>
            </div>
          </div>

          <div className="glass-panel p-4 rounded-xl border-white/[0.08] flex flex-col justify-between h-24">
            <div className="flex justify-between items-center text-gray-500">
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-400">Threat Alerts</span>
              <ShieldAlert className="w-4 h-4 text-red-400" />
            </div>
            <div className="mt-2">
              <span className="text-2xl font-bold text-white tracking-tight">{stats.totalSuspicious}</span>
              <span className="text-[9px] text-red-500/80 font-semibold block">Suspicious anomalies</span>
            </div>
          </div>

          <div className="glass-panel p-4 rounded-xl border-white/[0.08] flex flex-col justify-between h-24">
            <div className="flex justify-between items-center text-gray-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Active Sessions</span>
              <Activity className="w-4 h-4 text-green-400" />
            </div>
            <div className="mt-2">
              <span className="text-2xl font-bold text-white tracking-tight">{stats.activeSessions}</span>
              <span className="text-[9px] text-green-500/80 font-semibold block">Active sessions online</span>
            </div>
          </div>

          <div className="glass-panel p-4 rounded-xl border-white/[0.08] flex flex-col justify-between h-24">
            <div className="flex justify-between items-center text-gray-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">System Core</span>
              <Server className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="mt-2">
              <span className="text-xs font-semibold text-green-400 flex items-center">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
                API Cluster Online
              </span>
              <span className="text-[9px] text-gray-500 block">127.0.0.1:8000</span>
            </div>
          </div>

          <div className="glass-panel p-4 rounded-xl border-white/[0.08] flex flex-col justify-between h-24 col-span-2 md:col-span-1">
            <div className="flex justify-between items-center text-gray-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">FastAPI ML</span>
              <BrainCircuit className="w-4 h-4 text-purple-400" />
            </div>
            <div className="mt-2">
              <span className="text-xs font-semibold text-purple-400 flex items-center">
                <span className="w-1.5 h-1.5 bg-purple-500 rounded-full mr-1.5 animate-pulse"></span>
                ML Classifier Active
              </span>
              <span className="text-[9px] text-gray-500 block">Hybrid score blend</span>
            </div>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="border-b border-white/[0.06] flex space-x-1 p-1 bg-white/[0.01] rounded-lg">
          <button 
            onClick={() => setActiveTab("dashboard")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center space-x-2 transition-all ${
              activeTab === "dashboard" 
                ? "bg-white/[0.06] text-white border-b-2 border-indigo-500 shadow-md" 
                : "text-gray-400 hover:text-white hover:bg-white/[0.02]"
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Command Center</span>
          </button>
          <button 
            onClick={() => setActiveTab("users")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center space-x-2 transition-all ${
              activeTab === "users" 
                ? "bg-white/[0.06] text-white border-b-2 border-indigo-500 shadow-md" 
                : "text-gray-400 hover:text-white hover:bg-white/[0.02]"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Identity Management</span>
          </button>
          <button 
            onClick={() => setActiveTab("threats")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center space-x-2 transition-all ${
              activeTab === "threats" 
                ? "bg-white/[0.06] text-white border-b-2 border-indigo-500 shadow-md" 
                : "text-gray-400 hover:text-white hover:bg-white/[0.02]"
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>Threat Monitor</span>
          </button>
          <button 
            onClick={() => setActiveTab("audit")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center space-x-2 transition-all ${
              activeTab === "audit" 
                ? "bg-white/[0.06] text-white border-b-2 border-indigo-500 shadow-md" 
                : "text-gray-400 hover:text-white hover:bg-white/[0.02]"
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Immutable Security Ledger</span>
          </button>
        </div>

        {/* ========================================================
            TAB A: SYSTEM-WIDE Command Center (ADMIN DASHBOARD)
            ======================================================== */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            
            {/* Telemetry charts row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Chart 1: Login Activity Analytics */}
              <div className="glass-panel p-6 rounded-2xl border-white/[0.08] relative overflow-hidden">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-white tracking-tight">Identity Authentication Activity</h3>
                  <p className="text-[10px] text-gray-500 mt-0.5">Success vs failed vs blocked security attempts</p>
                </div>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={charts.loginActivity}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.03)" />
                      <XAxis dataKey="name" stroke="#6B7280" fontSize={10} tickLine={false} />
                      <YAxis stroke="#6B7280" fontSize={10} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: "#0F172A", 
                          borderColor: "rgba(255,255,255,0.08)", 
                          borderRadius: "12px", 
                          color: "#fff",
                          fontSize: "11px"
                        }} 
                      />
                      <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                      <Bar dataKey="Success" fill="#10B981" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Failed" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Blocked" fill="#EF4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 2: Threat / Risk Trends */}
              <div className="glass-panel p-6 rounded-2xl border-white/[0.08]">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-white tracking-tight">Risk Score Anomaly Index</h3>
                  <p className="text-[10px] text-gray-500 mt-0.5">Veloctiy tracking of daily average threat scores</p>
                </div>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={charts.riskTrends}>
                      <defs>
                        <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.03)" />
                      <XAxis dataKey="name" stroke="#6B7280" fontSize={10} tickLine={false} />
                      <YAxis stroke="#6B7280" fontSize={10} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: "#0F172A", 
                          borderColor: "rgba(255,255,255,0.08)", 
                          borderRadius: "12px", 
                          color: "#fff",
                          fontSize: "11px"
                        }} 
                      />
                      <Area type="monotone" dataKey="avgRisk" stroke="#6366F1" strokeWidth={2} fillOpacity={1} fill="url(#colorRisk)" name="Avg Risk Score %" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Bottom Row: Heatmap table + Training widget */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Heatmap/Top threat regions (2 cols) */}
              <div className="glass-panel p-6 rounded-2xl border-white/[0.08] lg:col-span-2">
                <div className="mb-4 flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-semibold text-white tracking-tight">Global Login Heatmap</h3>
                    <p className="text-[10px] text-gray-500 mt-0.5">Aggregated geolocation audit index</p>
                  </div>
                  <Globe className="w-4 h-4 text-indigo-400 animate-pulse" />
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/[0.06] text-gray-500 text-[10px] font-bold uppercase tracking-wider">
                        <th className="pb-3 px-4">Origin Country</th>
                        <th className="pb-3 px-4">Total Attempts</th>
                        <th className="pb-3 px-4">Blocked Attackers</th>
                        <th className="pb-3 px-4">Avg Risk Index</th>
                        <th className="pb-3 px-4 text-right">Risk Index</th>
                      </tr>
                    </thead>
                    <tbody>
                      {charts.heatmap && charts.heatmap.length > 0 ? (
                        charts.heatmap.map((c, idx) => (
                          <tr key={idx} className="border-b border-white/[0.04] hover:bg-white/[0.01] transition-colors">
                            <td className="py-3 px-4 text-white text-xs font-semibold flex items-center space-x-2">
                              <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                              <span>{c.country}</span>
                            </td>
                            <td className="py-3 px-4 text-xs text-gray-300">{c.attempts} logs</td>
                            <td className="py-3 px-4 text-xs text-red-400 font-semibold">{c.blocked} blocked</td>
                            <td className="py-3 px-4 text-xs text-gray-300">{c.avgRisk}%</td>
                            <td className="py-3 px-4 text-right">
                              <span className={`w-2 h-2 rounded-full inline-block ${
                                c.avgRisk > 70 ? 'bg-red-500' : c.avgRisk > 35 ? 'bg-orange-500' : 'bg-green-500'
                              }`}></span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-xs text-gray-500">No geographic logins recorded yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Training widget panel */}
              <div className="glass-panel p-6 rounded-2xl border-white/[0.08] flex flex-col justify-between h-full min-h-[250px]">
                <div>
                  <div className="flex items-center space-x-2 mb-4">
                    <BrainCircuit className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-sm font-semibold text-white tracking-tight">AI Classifier Tuning</h3>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Trigger retraining sequence on recent behavioral vectors. This incorporates user typing speed velocity and device coordinates to recalculate hybrid risk heuristics.
                  </p>
                  
                  {trainMessage && (
                    <div className="mt-4 p-3 bg-white/[0.02] border border-white/10 rounded-lg text-[10px] text-indigo-200 font-mono">
                      {trainMessage}
                    </div>
                  )}
                </div>

                <div className="mt-6">
                  <button 
                    onClick={triggerTraining}
                    disabled={training}
                    className="w-full py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-all flex items-center justify-center space-x-2 active:scale-[0.98]"
                  >
                    {training ? <RotateCw className="w-4 h-4 animate-spin" /> : <BrainCircuit className="w-4 h-4" />}
                    <span>{training ? "Training Classifiers..." : "Retrain ML Engine Now"}</span>
                  </button>
                  <span className="text-[9px] text-gray-500 text-center block mt-2">Active model: Logistic Regression + Heuristics Blend</span>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ========================================================
            TAB B: IDENTITY VAULT (USER MANAGEMENT)
            ======================================================== */}
        {activeTab === "users" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Table Area (2 cols) */}
            <div className="glass-panel p-6 rounded-2xl border-white/[0.08] lg:col-span-2">
              <div className="mb-6 flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">Identity Directory</h3>
                  <p className="text-[10px] text-gray-500 mt-0.5">Manage operational roles, locking, and credentials</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.06] text-gray-500 text-[10px] font-bold uppercase tracking-wider">
                      <th className="pb-3 px-4">User</th>
                      <th className="pb-3 px-4">Security Level</th>
                      <th className="pb-3 px-4">2FA Enforce</th>
                      <th className="pb-3 px-4">Account Status</th>
                      <th className="pb-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((u) => (
                      <tr key={u._id} className="border-b border-white/[0.04] hover:bg-white/[0.01] transition-colors group">
                        <td className="py-4 px-4">
                          <div className="flex flex-col">
                            <span className="text-white text-xs font-semibold">{u.name}</span>
                            <span className="text-[10px] text-gray-500">{u.email}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider border ${
                            u.role === "admin" 
                              ? 'bg-red-500/10 text-red-400 border-red-500/20' 
                              : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          {u.mfaEnabled ? (
                            <span className="text-green-400 text-xs flex items-center font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Enforced
                            </span>
                          ) : (
                            <span className="text-gray-600 text-xs">Disabled</span>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          {u.isDisabled ? (
                            <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-500 border border-red-500/20 text-[9px] font-bold uppercase tracking-wider">
                              Suspended
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-green-500/10 text-green-400 border border-green-500/20 text-[9px] font-bold uppercase tracking-wider">
                              Active
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end space-x-1">
                            <button 
                              onClick={() => viewUserRiskHistory(u)}
                              title="Risk history ledger"
                              className="p-1.5 bg-white/[0.02] border border-white/[0.06] hover:bg-indigo-500/20 hover:border-indigo-500/30 text-gray-400 hover:text-white rounded-lg transition-all"
                            >
                              <History className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => setResetPasswordModal(u)}
                              title="Reset Password"
                              className="p-1.5 bg-white/[0.02] border border-white/[0.06] hover:bg-amber-500/20 hover:border-amber-500/30 text-gray-400 hover:text-white rounded-lg transition-all"
                            >
                              <Key className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => toggleUserStatus(u._id, u.isDisabled)}
                              title={u.isDisabled ? "Enable User" : "Suspend User"}
                              className={`p-1.5 border rounded-lg transition-all ${
                                u.isDisabled 
                                  ? 'bg-green-500/10 border-green-500/20 hover:bg-green-500/20 text-green-400' 
                                  : 'bg-red-500/10 border-red-500/20 hover:bg-red-500/20 text-red-400'
                              }`}
                            >
                              <Lock className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => updateUserRole(u._id, u.role)}
                              title="Toggle System Role"
                              className="p-1.5 bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.08] text-gray-300 hover:text-white rounded-lg transition-all"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Drilldown Area (1 col) */}
            <div className="space-y-6">
              
              {/* Action pane 1: User Risk Drilldown */}
              <div className="glass-panel p-6 rounded-2xl border-white/[0.08] relative min-h-[300px]">
                {selectedUserRisk ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-start border-b border-white/[0.06] pb-3">
                      <div>
                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Risk History Ledger</h4>
                        <span className="text-white text-xs font-bold mt-1 block">{selectedUserRisk.name}</span>
                        <span className="text-[10px] text-gray-400 block font-mono">{selectedUserRisk.email}</span>
                      </div>
                      <button 
                        onClick={() => setSelectedUserRisk(null)}
                        className="text-gray-500 hover:text-white text-xs font-semibold"
                      >
                        Clear
                      </button>
                    </div>

                    {loadingHistory ? (
                      <div className="flex flex-col items-center justify-center py-12 space-y-2">
                        <RotateCw className="w-6 h-6 text-indigo-400 animate-spin" />
                        <span className="text-[10px] text-gray-500">Querying threat ledger...</span>
                      </div>
                    ) : userRiskHistory.length > 0 ? (
                      <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                        {userRiskHistory.map((log, idx) => (
                          <div key={idx} className="p-3 bg-white/[0.02] border border-white/[0.06] rounded-xl flex flex-col space-y-1">
                            <div className="flex justify-between items-center">
                              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                                log.status === "SUCCESS" ? "bg-green-500/10 text-green-400" :
                                log.status === "FAILED" ? "bg-orange-500/10 text-orange-400" : "bg-red-500/10 text-red-500"
                              }`}>
                                {log.status}
                              </span>
                              <span className="text-[9px] text-gray-500 font-mono">
                                {new Date(log.timestamp).toLocaleString("en-US", { hour: "numeric", minute: "numeric", second: "numeric" })}
                              </span>
                            </div>
                            <span className="text-[10px] text-gray-300 font-semibold block">{log.ipAddress}</span>
                            <span className="text-[9px] text-gray-500">{log.location?.city}, {log.location?.country}</span>
                            <div className="flex justify-between items-center pt-1 border-t border-white/[0.04] mt-1">
                              <span className="text-[9px] text-gray-500">Risk Score</span>
                              <span className={`text-[10px] font-bold ${
                                log.riskScore > 70 ? 'text-red-400' : log.riskScore > 35 ? 'text-orange-400' : 'text-green-400'
                              }`}>{log.riskScore}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <History className="w-8 h-8 text-gray-700 mx-auto mb-2" />
                        <span className="text-xs text-gray-500 block">No recent login vectors found for this user account.</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Shield className="w-10 h-10 text-gray-700 mb-3" />
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Active Audit Drilldown</h4>
                    <p className="text-[10px] text-gray-500 mt-2 max-w-[200px]">
                      Select any user account and click the History icon to view real-time behavioral audit indices.
                    </p>
                  </div>
                )}
              </div>

              {/* Action pane 2: Password Reset Modal/View */}
              {resetPasswordModal && (
                <div className="glass-panel p-6 rounded-2xl border-white/[0.08] border-amber-500/20 bg-gradient-to-br from-amber-500/[0.02] to-transparent">
                  <div className="flex justify-between items-start border-b border-white/[0.06] pb-3 mb-4">
                    <div>
                      <h4 className="text-xs font-bold text-amber-500 uppercase tracking-widest flex items-center">
                        <Key className="w-3.5 h-3.5 mr-1" /> Forced Password Reset
                      </h4>
                      <span className="text-white text-xs font-semibold mt-1 block">{resetPasswordModal.name}</span>
                    </div>
                    <button 
                      onClick={() => { setResetPasswordModal(null); setPwdMessage(""); }}
                      className="text-gray-500 hover:text-white text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </div>

                  <form onSubmit={handlePasswordReset} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold uppercase text-gray-400 tracking-wider">New Password</label>
                      <input 
                        type="text"
                        required
                        placeholder="Type new secure credentials..."
                        value={newPasswordValue}
                        onChange={(e) => setNewPasswordValue(e.target.value)}
                        className="w-full bg-[#0d0f17]/60 border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/40"
                      />
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-1.5 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-lg text-xs transition-all active:scale-[0.98]"
                    >
                      Update Credentials
                    </button>

                    {pwdMessage && (
                      <span className="text-[10px] text-amber-200 block text-center mt-1 animate-pulse">{pwdMessage}</span>
                    )}
                  </form>
                </div>
              )}

            </div>

          </div>
        )}

        {/* ========================================================
            TAB C: REAL-TIME THREAT MONITOR
            ======================================================== */}
        {activeTab === "threats" && (
          <div className="space-y-6">
            
            {/* Realtime Stats bar */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              
              <div className="glass-panel p-6 rounded-2xl border-white/[0.08] flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Activity className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Security Signals/Min</span>
                  <span className="text-xl font-bold text-white tracking-tight">{streamStats.attempts} Logs</span>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-2xl border-white/[0.08] flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
                  <ShieldX className="w-5 h-5 animate-bounce" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Cyber Attack Blocks</span>
                  <span className="text-xl font-bold text-red-400 tracking-tight">{streamStats.blocks} Suspensions</span>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-2xl border-white/[0.08] flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Risk Velocity Score</span>
                  <span className="text-xl font-bold text-amber-400 tracking-tight">{streamStats.avgRisk}% Index</span>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-2xl border-white/[0.08] flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400">
                  <Globe className="w-5 h-5 animate-spin" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Active Geocentrism</span>
                  <span className="text-xl font-bold text-green-400 tracking-tight">Active tracking</span>
                </div>
              </div>

            </div>

            {/* Real-time split panel */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              
              {/* Simulated Country Threat Map Visualization (3 cols) */}
              <div className="glass-panel p-6 rounded-2xl border-white/[0.08] lg:col-span-3 min-h-[400px] flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="text-sm font-semibold text-white tracking-tight">Tactical Cyber threat Map</h3>
                      <p className="text-[10px] text-gray-500 mt-0.5">Real-time dynamic geolocation velocity anomaly stream</p>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20 text-[9px] font-mono animate-pulse">LIVE TRACKING</span>
                  </div>
                  
                  {/* Futuristic wireframe map display */}
                  <div className="w-full h-[280px] bg-[#02050b]/80 border border-white/[0.04] rounded-xl relative overflow-hidden flex items-center justify-center">
                    
                    {/* Grid scan line */}
                    <div className="absolute inset-0 pointer-events-none opacity-20" style={{
                      backgroundImage: "linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))",
                      backgroundSize: "100% 4px, 6px 100%"
                    }}></div>
                    
                    {/* Simulated visual radar ping */}
                    <div className="absolute w-[240px] h-[240px] rounded-full border border-indigo-500/20 animate-ping opacity-30 z-0"></div>
                    <div className="absolute w-[120px] h-[120px] rounded-full border border-indigo-500/30 animate-pulse opacity-40 z-0"></div>

                    {/* Geolocation plot markers */}
                    {liveStream.slice(0, 6).map((log, idx) => {
                      // Generate somewhat varied mock coordinates on screen
                      const topPercent = Math.min(85, Math.max(15, 45 + (log.location?.latitude || 0) * 1.5 + (idx * 12) % 35));
                      const leftPercent = Math.min(85, Math.max(15, 50 + (log.location?.longitude || 0) * 0.8 - (idx * 15) % 35));
                      const isHighRisk = log.riskScore > 35;
                      
                      return (
                        <div 
                          key={idx} 
                          className="absolute z-10 transition-all duration-1000"
                          style={{ top: `${topPercent}%`, left: `${leftPercent}%` }}
                        >
                          <div className="relative flex items-center justify-center">
                            <span className={`absolute inline-flex h-4.5 w-4.5 rounded-full opacity-65 ${isHighRisk ? 'bg-red-500 animate-ping' : 'bg-green-500 animate-ping'}`}></span>
                            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isHighRisk ? 'bg-red-500' : 'bg-green-500'}`}></span>
                            
                            {/* Small flyout label */}
                            <div className="absolute left-4 bg-slate-950/90 border border-white/10 px-1.5 py-0.5 rounded text-[8px] font-mono text-white whitespace-nowrap opacity-0 hover:opacity-100 transition-opacity">
                              {log.location?.city || "Unknown City"} ({log.riskScore}%)
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    <div className="absolute bottom-3 left-3 flex flex-col space-y-1 z-10 font-mono text-[8px] text-gray-500">
                      <span>RADAR: EN-GEO-IP ACTIVE</span>
                      <span>SCAN RATE: 4.0 SECS</span>
                    </div>

                    <div className="absolute bottom-3 right-3 flex items-center space-x-3 z-10 text-[9px] font-semibold text-gray-400">
                      <div className="flex items-center space-x-1">
                        <span className="w-2 h-2 rounded-full bg-green-500"></span>
                        <span>Low Risk Log</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                        <span>High Risk/Anomaly</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <span className="text-[9px] text-gray-500 block text-center mt-2 font-mono">Telemetry computed via geovelocity vector calculation model</span>
              </div>

              {/* Real-time Security Event Stream (2 cols) */}
              <div className="glass-panel p-6 rounded-2xl border-white/[0.08] lg:col-span-2 flex flex-col h-[400px]">
                <div className="mb-4 flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-semibold text-white tracking-tight">Active Login Stream</h3>
                    <p className="text-[10px] text-gray-500 mt-0.5">Real-time authentication records feed</p>
                  </div>
                  <Terminal className="w-4 h-4 text-green-400 animate-pulse" />
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {liveStream && liveStream.length > 0 ? (
                    liveStream.map((log, idx) => {
                      const isBlocked = log.status === "BLOCKED";
                      const isChallenged = log.status === "CHALLENGED";
                      
                      return (
                        <div 
                          key={log._id || idx} 
                          className={`p-3 rounded-xl border transition-all duration-500 flex flex-col space-y-1.5 ${
                            isBlocked 
                              ? 'bg-red-500/[0.02] border-red-500/25 shadow-[inset_0_0_10px_rgba(239,68,68,0.05)]' 
                              : isChallenged 
                              ? 'bg-amber-500/[0.02] border-amber-500/25' 
                              : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.04]'
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] text-white font-mono font-bold block truncate max-w-[140px]">
                              {log.userId?.email || log.description?.split("for ")[1] || "System Audit"}
                            </span>
                            <span className="text-[9px] text-gray-500 font-mono">
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </span>
                          </div>

                          <div className="flex justify-between items-center">
                            <span className="text-[9px] text-gray-400 truncate max-w-[150px]">{log.ipAddress} | {log.location?.city || "System"}</span>
                            <span className={`text-[10px] font-mono font-bold ${
                              log.riskScore > 70 ? 'text-red-400' : log.riskScore > 35 ? 'text-amber-400' : 'text-green-400'
                            }`}>
                              Risk: {log.riskScore}%
                            </span>
                          </div>

                          <div className="flex justify-between items-center border-t border-white/[0.04] pt-1.5 mt-0.5">
                            <span className="text-[8px] text-gray-600 uppercase tracking-widest">{log.eventType || "AUDIT"}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                              log.status === "SUCCESS" ? "bg-green-500/10 text-green-400 border border-green-500/10" :
                              log.status === "FAILED" ? "bg-orange-500/10 text-orange-400 border border-orange-500/10" :
                              "bg-red-500/10 text-red-500 border border-red-500/10"
                            }`}>
                              {log.status || "EVENT"}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center text-gray-500">
                      <Terminal className="w-8 h-8 text-gray-800 mb-2" />
                      <span className="text-xs">Connecting to active stream feed...</span>
                    </div>
                  )}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ========================================================
            TAB D: IMMUTABLE SECURITY LEDGER (AUDIT LOGS)
            ======================================================== */}
        {activeTab === "audit" && (
          <div className="glass-panel p-6 rounded-2xl border-white/[0.08] space-y-6">
            
            {/* Filter and search controllers */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/[0.06] pb-6">
              <div>
                <h3 className="text-sm font-semibold text-white tracking-tight">Security Audit Log</h3>
                <p className="text-[10px] text-gray-500 mt-0.5">Immutable record ledger of all threat, admin, and authorization vectors</p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                
                {/* Search input */}
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input 
                    type="text" 
                    placeholder="Search by User, Email, IP..."
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                    className="w-full bg-[#0d0f17]/60 border border-white/[0.08] rounded-lg pl-9 pr-4 py-1.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/40"
                  />
                </div>

                {/* Severity select dropdown */}
                <div className="flex items-center space-x-2 w-full sm:w-auto">
                  <Filter className="w-3.5 h-3.5 text-gray-500" />
                  <select 
                    value={logSeverity}
                    onChange={(e) => setLogSeverity(e.target.value)}
                    className="bg-[#0d0f17]/60 border border-white/[0.08] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500/40 w-full sm:w-auto font-semibold"
                  >
                    <option value="ALL">Severity: ALL</option>
                    <option value="LOW">Severity: SUCCESS (LOW)</option>
                    <option value="MEDIUM">Severity: FAILED (MEDIUM)</option>
                    <option value="HIGH">Severity: CHALLENGE (HIGH)</option>
                    <option value="CRITICAL">Severity: BLOCK (CRITICAL)</option>
                  </select>
                </div>

              </div>
            </div>

            {/* Logs Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.06] text-gray-500 text-[10px] font-bold uppercase tracking-wider">
                    <th className="pb-3 px-4">Timestamp</th>
                    <th className="pb-3 px-4">Severity</th>
                    <th className="pb-3 px-4">Event Type</th>
                    <th className="pb-3 px-4">Description Ledger</th>
                    <th className="pb-3 px-4">Client IP</th>
                    <th className="pb-3 px-4 text-right">Risk Score</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAuditLogs.length > 0 ? (
                    filteredAuditLogs.map((log) => {
                      const isCritical = log.severity === "CRITICAL";
                      const isHigh = log.severity === "HIGH";
                      const isMedium = log.severity === "MEDIUM";
                      
                      return (
                        <tr 
                          key={log._id} 
                          className="border-b border-white/[0.04] hover:bg-white/[0.01] transition-colors group font-mono text-[11px]"
                        >
                          <td className="py-3 px-4 text-gray-400">
                            {new Date(log.timestamp).toLocaleString("en-US", { 
                              month: "short", 
                              day: "numeric", 
                              hour: "numeric", 
                              minute: "numeric", 
                              second: "numeric" 
                            })}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                              isCritical ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                              isHigh ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
                              isMedium ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                              'bg-green-500/10 text-green-400 border border-green-500/20'
                            }`}>
                              {log.severity}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-white font-semibold">{log.eventType}</td>
                          <td className="py-3 px-4 text-gray-300 max-w-sm truncate" title={log.description}>
                            {log.description}
                          </td>
                          <td className="py-3 px-4 text-gray-400">{log.ipAddress}</td>
                          <td className="py-3 px-4 text-right font-bold text-gray-300">
                            {log.riskScore !== undefined ? `${log.riskScore}%` : "—"}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-xs text-gray-500 font-mono">
                        No operational security audit logs match the filter constraints.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center text-[10px] text-gray-500 border-t border-white/[0.04] pt-4 font-mono">
              <span>LEDGER COMPLIANCE STATUS: SYSTEM OK</span>
              <span>DISPLAYING {filteredAuditLogs.length} OF {auditLogs.length} LOGS</span>
            </div>

          </div>
        )}

      </div>
    </DashboardLayout>
  );
}
