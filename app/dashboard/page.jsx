"use client";

import React, { useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { 
  ShieldCheck, 
  ShieldAlert, 
  Activity, 
  Search, 
  MoreVertical, 
  ArrowUpRight, 
  ArrowDownRight,
  Fingerprint,
  Cpu,
  Globe,
  Settings,
  X,
  Laptop,
  Smartphone
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";

// Mock data representing Login Trends (Spline Wave - Exchange Rates replica)
const trendData = [
  { month: "Mar", logins: 10.5, trustRate: 92 },
  { month: "Apr", logins: 12.0, trustRate: 94 },
  { month: "May", logins: 14.8, trustRate: 91 },
  { month: "Jun", logins: 11.2, trustRate: 95 },
  { month: "Jul", logins: 13.5, trustRate: 96 },
  { month: "Aug", logins: 10.0, trustRate: 98 },
  { month: "Sep", logins: 12.5, trustRate: 97 },
  { month: "Oct", logins: 11.8, trustRate: 99 },
  { month: "Nov", logins: 13.0, trustRate: 98 },
];

// Mock data representing Weekly Frequencies (Last Costs replica)
const frequencyData = [
  { name: "Mon", regular: 120, suspicious: 4 },
  { name: "Tue", regular: 150, suspicious: 8 },
  { name: "Wed", regular: 190, suspicious: 12 },
  { name: "Thu", regular: 160, suspicious: 5 },
  { name: "Fri", regular: 220, suspicious: 15 },
  { name: "Sat", regular: 90, suspicious: 2 },
  { name: "Sun", regular: 80, suspicious: 1 },
];

// Mock data representing Profile Sparkline Risk (Total Profit replica)
const sparklineData = [
  { day: 1, risk: 2.1 },
  { day: 2, risk: 2.8 },
  { day: 3, risk: 2.3 },
  { day: 4, risk: 3.5 },
  { day: 5, risk: 2.4 },
  { day: 6, risk: 2.0 },
  { day: 7, risk: 1.8 },
];

export default function DashboardOverview() {
  const [user, setUser] = useState({ name: "Robert Washington", email: "admin@example.com", role: "admin" });
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = React.useState(false);
  const [telemetry, setTelemetry] = useState({
    trustPercentage: 98.4,
    recentActivities: [],
    trendData: trendData,
    frequencyData: frequencyData,
    lastSuspicious: null,
    trustedDevices: [],
    sparklineData: sparklineData,
    riskIndex: 1.8,
    riskChangePercent: -24
  });

  React.useEffect(() => {
    setMounted(true);
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch (err) {
      console.error(err);
    }

    const fetchTelemetry = async () => {
      try {
        const res = await fetch("/api/user/telemetry");
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            setTelemetry({
              trustPercentage: data.trustPercentage,
              recentActivities: data.recentActivities,
              trendData: data.trendData.length > 0 ? data.trendData : trendData,
              frequencyData: data.frequencyData.length > 0 ? data.frequencyData : frequencyData,
              lastSuspicious: data.lastSuspicious,
              trustedDevices: data.trustedDevices,
              sparklineData: data.sparklineData.length > 0 ? data.sparklineData : sparklineData,
              riskIndex: data.riskIndex,
              riskChangePercent: data.riskChangePercent
            });
            if (data.user) {
              setUser(data.user);
            }
          }
        }
      } catch (err) {
        console.error("Telemetry fetch error:", err);
      }
    };
    fetchTelemetry();
  }, []);

  if (!mounted) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh] text-gray-500 text-xs">
          <span className="animate-pulse">Loading dashboard telemetry...</span>
        </div>
      </DashboardLayout>
    );
  }

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const getIcon = (type, title) => {
    if (type === "risk") return ShieldAlert;
    if (title.toLowerCase().includes("device")) return Fingerprint;
    return Globe;
  };

  const activitiesToUse = telemetry.recentActivities.length > 0 
    ? telemetry.recentActivities.map(act => ({ ...act, icon: getIcon(act.type, act.title) }))
    : [
        { id: 1, title: "Login from Chrome", type: "trust", detail: "Today • 10:12 AM", value: "+10 Trust", icon: Globe },
        { id: 2, title: "Suspicious Geo-Velocity", type: "risk", detail: "Yesterday • 4:32 PM", value: "-50 Risk", icon: ShieldAlert },
        { id: 3, title: "New Device Registered", type: "trust", detail: "Yesterday • 11:15 AM", value: "+15 Trust", icon: Fingerprint }
      ];

  const filteredActivities = activitiesToUse.filter(activity => 
    activity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    activity.detail.toLowerCase().includes(searchQuery.toLowerCase())
  );


  // Custom SVG Radial trust ring circular dial (Efficiency Widget Replica)
  const CircularTrustDial = ({ percentage = 98.4 }) => {
    const radius = 50;
    const strokeWidth = 10;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className="relative flex flex-col items-center justify-center h-44 w-full">
        <svg className="w-32 h-32 transform -rotate-90">
          {/* Background circle track */}
          <circle
            cx="64"
            cy="64"
            r={radius}
            stroke="rgba(255, 255, 255, 0.03)"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Glowing indicator path */}
          <circle
            cx="64"
            cy="64"
            r={radius}
            stroke="url(#trustDialGrad)"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
          <defs>
            <linearGradient id="trustDialGrad" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#6366F1" />
              <stop offset="1" stopColor="#A855F7" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-white tracking-tight">{percentage}%</span>
          <span className="text-[9px] uppercase tracking-widest text-indigo-400 font-bold mt-1">Secured</span>
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col lg:flex-row gap-6 text-white max-w-[1400px] mx-auto z-10 relative">
        
        {/* Main Central Grid Area (Left + Middle Column groups) */}
        <div className="flex-1 space-y-6">
          
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.04] pb-5">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white mb-1 select-none">Overview</h2>
              <p className="text-gray-500 text-xs mt-0.5">Unified security overview, identity trust scores, and dynamic behavior logs.</p>
            </div>
            
            {/* Search and Filters Header */}
            <div className="flex items-center space-x-3.5">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input 
                  type="text"
                  placeholder="Search events..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-[#0d0f17]/40 border border-white/[0.06] rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/5 transition-all w-52 md:w-64"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-white rounded-md hover:bg-white/10 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
              <button className="flex items-center space-x-1.5 px-3.5 py-2 bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition-all">
                <span>Change views</span>
              </button>
              <button className="p-2 bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] rounded-xl text-gray-400 hover:text-white transition-all">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Central Grid Row: Shield Card + Spline Wave */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            
            {/* Left Card: Active Identity Shield (Credit Card Widget Replica) */}
            <div className="md:col-span-2 rounded-3xl bg-gradient-to-tr from-indigo-700 via-indigo-600 to-purple-600 border border-indigo-400/25 p-7 flex flex-col justify-between h-[230px] relative overflow-hidden shadow-[0_20px_50px_rgba(99,102,241,0.25)] hover:border-indigo-400/40 transition-all group">
              
              {/* Glossy Spotlights overlay */}
              <div className="absolute inset-0 bg-white/[0.03] backdrop-blur-[1px] pointer-events-none z-0"></div>
              <div className="absolute -top-16 -right-16 w-36 h-36 bg-white/5 rounded-full pointer-events-none z-0"></div>
              
              {/* Overlapping transparent circles (Mastercard logo replica) */}
              <div className="absolute bottom-6 right-6 flex items-center -space-x-4 opacity-30 group-hover:opacity-40 transition-opacity">
                <div className="w-12 h-12 rounded-full bg-white border border-white/20"></div>
                <div className="w-12 h-12 rounded-full bg-white border border-white/20"></div>
              </div>

              {/* Card top row */}
              <div className="relative z-10 flex justify-between items-start">
                {/* Visual chip card element */}
                <div className="w-10 h-8 rounded-lg bg-yellow-400/20 border border-yellow-400/30 flex flex-col justify-between p-1.5 shadow-inner">
                  <div className="grid grid-cols-3 gap-0.5 h-full w-full">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <div key={i} className="border-[0.5px] border-yellow-400/30 rounded-sm"></div>
                    ))}
                  </div>
                </div>
                {/* Badge ID type */}
                <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-200 bg-white/10 px-2.5 py-1 rounded-full border border-white/10 shadow-sm">
                  Identity Shield
                </span>
              </div>

              {/* Card middle row: Cryptographic signature numbers */}
              <div className="relative z-10 mt-6">
                <span className="text-lg md:text-xl font-mono font-bold tracking-[0.2em] text-white">
                  {user.role === "admin" ? "ID: 7701 •••• •••• 9924" : "ID: 4402 •••• •••• 1152"}
                </span>
              </div>

              {/* Card bottom row */}
              <div className="relative z-10 flex justify-between items-end mt-4">
                <div>
                  <span className="text-[8px] uppercase tracking-wider text-indigo-200 block mb-0.5 font-bold">Secure Holder</span>
                  <span className="text-xs font-semibold text-white tracking-wide">{user.name}</span>
                </div>
                <div className="text-right">
                  <span className="text-[8px] uppercase tracking-wider text-indigo-200 block mb-0.5 font-bold">Session Expiry</span>
                  <span className="text-xs font-semibold text-white tracking-wide font-mono">12/28</span>
                </div>
              </div>

            </div>

            {/* Right Card: Login Trends (Exchange Rates Widget Curve Replica) */}
            <div className="md:col-span-3 glass-panel p-6 rounded-3xl flex flex-col justify-between h-[230px] hover:border-white/[0.12] transition-all relative overflow-hidden group">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Login trends</h3>
                  <p className="text-[10px] text-gray-500 mt-0.5">Average frequency curve per week</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md font-bold font-mono">USD • IDX</span>
                </div>
              </div>

              {/* Sleek Recharts Spline line Area chart */}
              <div className="flex-1 w-full text-xs min-h-[120px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={telemetry.trendData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="trendSplineGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#818cf8" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#818cf8" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.015)" vertical={false} />
                    <XAxis dataKey="month" stroke="#475569" fontSize={8} tickLine={false} axisLine={false} />
                    <YAxis stroke="#475569" fontSize={8} tickLine={false} axisLine={false} domain={[8, 16]} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0d0f17', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px', color: '#fff', fontSize: '10px' }}
                      itemStyle={{ color: '#fff' }}
                      labelStyle={{ color: '#64748b' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="logins" 
                      stroke="#818cf8" 
                      strokeWidth={2.2} 
                      fillOpacity={1} 
                      fill="url(#trendSplineGrad)" 
                      name="Active Logins"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* New Row: Last Suspicious Attempt + Trusted Devices Summary */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            
            {/* Last Suspicious Attempt Card */}
            <div className={`md:col-span-3 glass-panel p-6 rounded-3xl transition-all duration-300 relative overflow-hidden group ${telemetry.lastSuspicious ? 'hover:border-red-500/20 hover:shadow-[0_15px_30px_rgba(239,68,68,0.04)]' : 'hover:border-green-500/20'}`}>
              <div className={`absolute top-0 left-0 w-[3px] h-full ${telemetry.lastSuspicious ? 'bg-red-500' : 'bg-green-500'}`}></div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className={`text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 ${telemetry.lastSuspicious ? 'text-red-400' : 'text-green-400'}`}>
                    {telemetry.lastSuspicious ? (
                      <>
                        <ShieldAlert className="w-3.5 h-3.5 animate-pulse" />
                        <span>Last Suspicious Attempt</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Security Integrity</span>
                      </>
                    )}
                  </h3>
                  <p className="text-[10px] text-gray-500 mt-0.5">
                    {telemetry.lastSuspicious ? "Critical behavioral security anomaly detected" : "All authentication channels operating fully securely"}
                  </p>
                </div>
                {telemetry.lastSuspicious && (
                  <span className="px-2 py-0.5 bg-red-500/10 text-red-400 border border-red-500/20 text-[9px] font-bold rounded-full uppercase tracking-wider">
                    {telemetry.lastSuspicious.riskScore}% Risk Score
                  </span>
                )}
              </div>
              
              <div className="space-y-3">
                {telemetry.lastSuspicious ? (
                  <>
                    <div className="flex justify-between items-center p-3 bg-red-500/5 border border-red-500/10 rounded-2xl">
                      <div>
                        <span className="text-[11px] font-bold text-white block">{telemetry.lastSuspicious.title}</span>
                        <span className="text-[10px] text-gray-400 mt-0.5 block">{telemetry.lastSuspicious.detail}</span>
                      </div>
                      <span className="text-[9px] font-bold text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-1 rounded-lg uppercase tracking-wide">
                        {telemetry.lastSuspicious.status || "Challenged"}
                      </span>
                    </div>
                    <div className="text-[10px] text-gray-500 flex items-center justify-between px-1">
                      <span>Logged: {telemetry.lastSuspicious.timestamp}</span>
                      <Link href="/alerts" className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center">
                        <span>Investigate Threat</span>
                        <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
                      </Link>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between items-center p-3 bg-green-500/5 border border-green-500/10 rounded-2xl">
                      <div>
                        <span className="text-[11px] font-bold text-white block">No Suspicious Activity Detected</span>
                        <span className="text-[10px] text-gray-400 mt-0.5 block">Your account reputation is perfectly clean and optimal.</span>
                      </div>
                      <span className="text-[9px] font-bold text-green-400 bg-green-500/10 border border-green-500/20 px-2 py-1 rounded-lg uppercase tracking-wide">
                        Protected
                      </span>
                    </div>
                    <div className="text-[10px] text-gray-500 flex items-center justify-between px-1">
                      <span>Last checked: Just now</span>
                      <span className="text-indigo-400 font-semibold flex items-center select-none">
                        <span>Shield Active</span>
                        <ShieldCheck className="w-3.5 h-3.5 ml-1 text-indigo-400" />
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Trusted Hardware summary */}
            <div className="md:col-span-2 glass-panel p-6 rounded-3xl hover:border-indigo-500/20 hover:shadow-[0_15px_30px_rgba(99,102,241,0.04)] transition-all duration-300 relative group flex flex-col justify-between">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center space-x-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Trusted Hardware</span>
                  </h3>
                  <p className="text-[10px] text-gray-500 mt-0.5">Secure verified hardware summary</p>
                </div>
                <span className="text-[9px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md">
                  {telemetry.trustedDevices.length || 1} Active
                </span>
              </div>

              <div className="space-y-2.5">
                {telemetry.trustedDevices.length > 0 ? (
                  telemetry.trustedDevices.map((dev, idx) => (
                    <div key={idx} className="flex items-center justify-between text-[11px] p-2 bg-white/[0.01] border border-white/[0.04] rounded-xl hover:bg-white/[0.02] transition-colors">
                      <div className="flex items-center space-x-2">
                        {dev.isMobile ? (
                          <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
                        ) : (
                          <Laptop className="w-3.5 h-3.5 text-indigo-400" />
                        )}
                        <span className="text-white font-semibold">{dev.name}</span>
                      </div>
                      <span className="text-[9px] text-gray-400">{dev.status}</span>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="flex items-center justify-between text-[11px] p-2 bg-white/[0.01] border border-white/[0.04] rounded-xl hover:bg-white/[0.02] transition-colors">
                      <div className="flex items-center space-x-2">
                        <Laptop className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="text-white font-semibold">Unknown Client (Pre-auth)</span>
                      </div>
                      <span className="text-[9px] text-gray-400">Active Now</span>
                    </div>
                  </>
                )}
              </div>
            </div>

          </div>

          {/* Bottom Grid Row: Frequency Bar Chart + Trust circular indicator */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Left Card: Weekly Frequency Bar Chart (Last Costs Replica) */}
            <div className="md:col-span-2 glass-panel p-6 rounded-3xl hover:border-white/[0.12] transition-all relative group flex flex-col justify-between">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Last logs cost</h3>
                  <p className="text-[10px] text-gray-500 mt-0.5">Ratio of regular authentications vs suspicious events</p>
                </div>
                <button className="p-1.5 bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.06] rounded-lg text-gray-400 hover:text-white transition-all">
                  <MoreVertical className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Recharts Dual Bar chart */}
              <div className="h-44 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={telemetry.frequencyData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }} barGap={3}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.015)" vertical={false} />
                    <XAxis dataKey="name" stroke="#475569" fontSize={8} tickLine={false} axisLine={false} />
                    <YAxis stroke="#475569" fontSize={8} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0d0f17', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '10px' }}
                    />
                    {/* Alternate rounded bars */}
                    <Bar dataKey="regular" fill="#818cf8" radius={[4, 4, 0, 0]} maxBarSize={12} name="Regular Logins" />
                    <Bar dataKey="suspicious" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={12} name="Suspicious Checks" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right Card: Circular trust dial (Efficiency Indicator Replica) */}
            <div className="glass-panel p-6 rounded-3xl hover:border-white/[0.12] transition-all relative flex flex-col justify-between group">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Efficiency</h3>
                  <p className="text-[10px] text-gray-500 mt-0.5">Account safety trust score</p>
                </div>
                <button className="p-1.5 bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.06] rounded-lg text-gray-400 hover:text-white transition-all">
                  <MoreVertical className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Radial circle */}
              <div className="flex-grow flex items-center justify-center mt-2">
                <CircularTrustDial percentage={telemetry.trustPercentage} />
              </div>

              {/* Status footer inside dial card */}
              <div className="flex justify-between border-t border-white/[0.04] pt-4 mt-2">
                <div className="flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                  <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Secured</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse"></span>
                  <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Optimal</span>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Right-Hand Security Rail Panel ( robert Washington profiles / activities replica) */}
        <aside className="w-full lg:w-[340px] glass-panel border border-white/[0.06] rounded-3xl p-6 flex flex-col space-y-7 z-10 relative bg-white/[0.01] backdrop-blur-md">
          
          {/* Active Profile Info */}
          <div className="flex items-center space-x-4 border-b border-white/[0.04] pb-6">
            {/* Glowing avatar initials */}
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg border border-indigo-400/25">
                <span className="text-sm font-bold text-white tracking-wider">{getInitials(user?.name)}</span>
              </div>
              {/* Online telemetry pulse */}
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[#030712] animate-pulse"></span>
            </div>
            <div>
              <h4 className="text-sm font-bold text-white tracking-tight select-none">{user?.name}</h4>
              <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mt-0.5 block">
                {user?.role === "admin" ? "Security Commander" : "Standard User"}
              </span>
            </div>
            <div className="flex-grow"></div>
            <button className="p-1.5 bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.06] rounded-lg text-gray-400 hover:text-white transition-all">
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Sparkline Risk Score indicator (Total Profit replica) */}
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5 hover:border-white/10 transition-all flex flex-col justify-between">
            <div className="flex justify-between items-start mb-3">
              <div>
                <span className="text-[9px] uppercase tracking-widest text-gray-500 font-bold">Total Risk Index</span>
                <h3 className="text-2xl font-black text-white mt-1 leading-none font-mono">{telemetry.riskIndex}%</h3>
              </div>
              {telemetry.riskChangePercent >= 0 ? (
                <span className="text-[9px] font-bold text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-md flex items-center space-x-0.5">
                  <ArrowUpRight className="w-3 h-3" />
                  <span>+{telemetry.riskChangePercent}%</span>
                </span>
              ) : (
                <span className="text-[9px] font-bold text-green-400 bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded-md flex items-center space-x-0.5">
                  <ArrowDownRight className="w-3 h-3" />
                  <span>{telemetry.riskChangePercent}%</span>
                </span>
              )}
            </div>

            {/* Sparkline Recharts curve widget */}
            <div className="h-12 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={telemetry.sparklineData} margin={{ top: 2, right: 2, left: -30, bottom: 2 }}>
                  <defs>
                    <linearGradient id="riskSparkGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <Area 
                    type="monotone" 
                    dataKey="risk" 
                    stroke="#ef4444" 
                    strokeWidth={1.8} 
                    fillOpacity={1} 
                    fill="url(#riskSparkGrad)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Security Activity Timeline (Transactions replica) */}
          <div className="space-y-4 flex-1 flex flex-col justify-between">
            <div>
              <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest block mb-4">Recent Security Activity</span>
              <div className="space-y-3.5">
                {filteredActivities.length === 0 ? (
                  <div className="text-center py-6 text-gray-500 text-xs">No matching activities found.</div>
                ) : (
                  filteredActivities.map((activity) => (
                    <div 
                      key={activity.id} 
                      className={`flex items-center justify-between p-3.5 bg-white/[0.01] border border-white/[0.04] rounded-xl transition-all duration-300 hover:-translate-y-0.5 ${
                        activity.type === 'risk' 
                          ? 'hover:border-red-500/20 hover:shadow-[0_8px_20px_rgba(239,68,68,0.04)]' 
                          : 'hover:border-indigo-500/20 hover:shadow-[0_8px_20px_rgba(99,102,241,0.04)]'
                      } hover:bg-white/[0.02]`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${
                          activity.type === 'risk' 
                            ? 'bg-red-500/10 border border-red-500/20 text-red-400' 
                            : 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-400'
                        }`}>
                          <activity.icon className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <h4 className="text-[11px] font-bold text-white tracking-wide">{activity.title}</h4>
                          <p className="text-[9px] text-gray-500 mt-0.5 uppercase tracking-wider font-semibold">{activity.detail}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md font-mono ${
                          activity.type === 'risk' 
                            ? 'text-red-400 bg-red-500/10 border border-red-500/20' 
                            : 'text-green-400 bg-green-500/10 border border-green-500/20'
                        }`}>
                          {activity.value}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Bottom Report trigger */}
            <div className="border-t border-white/[0.04] pt-5 mt-4">
              <div className="p-4 bg-gradient-to-tr from-indigo-950/40 to-indigo-900/30 border border-indigo-500/10 rounded-2xl flex flex-col space-y-3">
                <div>
                  <h5 className="text-[11px] font-bold text-white">Full Security Report</h5>
                  <p className="text-[9px] text-gray-500 mt-0.5">Annual detailed telemetry logs compilation</p>
                </div>
                <button className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-bold tracking-wide uppercase transition-all shadow-[0_4px_15px_rgba(99,102,241,0.2)]">
                  Download Report
                </button>
              </div>
            </div>

          </div>

        </aside>

      </div>
    </DashboardLayout>
  );
}
