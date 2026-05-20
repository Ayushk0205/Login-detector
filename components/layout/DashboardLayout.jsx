"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  Activity, 
  ShieldAlert, 
  Users, 
  Settings, 
  LogOut, 
  ShieldCheck, 
  History, 
  Laptop, 
  TrendingUp, 
  Key, 
  BrainCircuit,
  Bell
} from "lucide-react";
import RealTimeAlertToasts from "@/components/RealTimeAlertToasts";

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async (e) => {
    e.preventDefault();
    try {
      // 1. Trigger server-side secure logout to clear httpOnly cookie
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Secure logout request failed:", err);
    }
    
    // 2. Clear local session keys if any
    localStorage.removeItem("user");
    
    // 3. Force redirect to login console
    router.push("/login");
  };

  // Logo SVG replica: Double brackets (<>) in a glowing shield outline
  const AuthKitLogo = () => (
    <svg className="w-7 h-7" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" fill="url(#layoutLogoGrad)" />
      <rect x="0.5" y="0.5" width="39" height="39" rx="9.5" stroke="white" strokeOpacity="0.08" />
      <path d="M16 14L10 20L16 26" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24 14L30 20L24 26" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <defs>
        <linearGradient id="layoutLogoGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366F1" />
          <stop offset="1" stopColor="#4F46E5" />
        </linearGradient>
      </defs>
    </svg>
  );

  const [role, setRole] = React.useState("user");
  const [user, setUser] = React.useState({ name: "Robert Washington", email: "admin@example.com", role: "admin" });
  const [unreadCount, setUnreadCount] = React.useState(0);

  React.useEffect(() => {
    try {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        const parsed = JSON.parse(userStr);
        setUser(parsed);
        if (parsed.role) {
          setRole(parsed.role.toLowerCase());
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Track unread alert count via SSE for the sidebar badge
  React.useEffect(() => {
    let es;
    const connect = () => {
      es = new EventSource("/api/alerts/stream");
      es.onmessage = (e) => {
        try {
          const payload = JSON.parse(e.data);
          if (payload.type === "new_alerts" && payload.alerts?.length > 0) {
            setUnreadCount(prev => prev + payload.alerts.length);
          }
        } catch (_) {}
      };
      es.onerror = () => { es.close(); setTimeout(connect, 5000); };
    };
    connect();
    return () => { if (es) es.close(); };
  }, []);

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const section1Items = [
    { label: "Core Overview", href: "/dashboard", icon: Activity },
    ...(role === "admin" ? [
      { label: "Threat Alerts", href: "/alerts", icon: Bell },
      { label: "Suspicious Activity", href: "/suspicious-activity", icon: ShieldAlert },
    ] : []),
    { label: "Authentication Logs", href: "/login-history", icon: History },
  ];

  const section2Items = [
    { label: "Trusted Hardware", href: "/devices", icon: Laptop },
    { label: "Active Sessions", href: "/sessions", icon: Key },
  ];

  const section3Items = [
    { label: "Risk Explainers", href: "/risk-analysis", icon: BrainCircuit },
    { label: "Security Hardening", href: "/security-settings", icon: Settings },
    ...(role === "admin" ? [
      { label: "Threat Analytics", href: "/analytics", icon: TrendingUp },
      { label: "System Administration", href: "/admin", icon: Users },
    ] : []),
  ];

  return (
    <div className="min-h-screen bg-[#030712] flex flex-col md:flex-row text-white font-sans relative">
      {/* Blueprint Grid Background */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          backgroundSize: '60px 60px',
          backgroundImage: `
            url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M 30 25 L 30 35 M 25 30 L 35 30' stroke='rgba(129, 140, 248, 0.08)' stroke-width='1'/%3E%3Cpath d='M 0 30 L 60 30 M 30 0 L 30 60' stroke='rgba(255, 255, 255, 0.008)' stroke-width='1'/%3E%3C/svg%3E")
          `,
          maskImage: 'radial-gradient(ellipse at center, black 70%, transparent 95%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 70%, transparent 95%)'
        }}
      ></div>

      {/* Sidebar */}
      <aside className="w-full md:w-64 glass-panel border-r border-white/[0.06] flex flex-col hidden md:flex z-10 relative">
        <div className="p-5 border-b border-white/[0.06] flex items-center space-x-3 bg-white/[0.01]">
          <AuthKitLogo />
          <h1 className="text-sm font-bold tracking-[0.18em] text-white select-none">
            SEC<span className="text-indigo-400">GUARD</span>
          </h1>
        </div>

        <div className="flex-grow overflow-y-auto p-4 space-y-6">
          <div>
            <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest px-3 block mb-3">
              {role === "admin" ? "Threat Monitoring" : "Activity Monitor"}
            </span>
            <nav className="space-y-1">
              {section1Items.map((item) => {
                const isActive = pathname === item.href;
                const showBadge = item.href === "/alerts" && unreadCount > 0;
                return (
                  <Link 
                    key={item.href} 
                    href={item.href} 
                    onClick={() => item.href === "/alerts" && setUnreadCount(0)}
                    className={`flex items-center space-x-3 px-3 py-2 rounded-xl transition-all duration-200 ${
                      isActive 
                        ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/25 shadow-sm" 
                        : "text-gray-400 hover:text-gray-200 hover:bg-white/[0.02]"
                    }`}
                  >
                    <item.icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-gray-500'}`} />
                    <span className="text-xs font-semibold flex-1">{item.label}</span>
                    {showBadge && (
                      <span className="min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-red-500 text-white text-[9px] font-black px-1 animate-pulse">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div>
            <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest px-3 block mb-3">Identity & Hardware</span>
            <nav className="space-y-1">
              {section2Items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link 
                    key={item.href} 
                    href={item.href} 
                    className={`flex items-center space-x-3 px-3 py-2 rounded-xl transition-all duration-200 ${
                      isActive 
                        ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/25 shadow-sm" 
                        : "text-gray-400 hover:text-gray-200 hover:bg-white/[0.02]"
                    }`}
                  >
                    <item.icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-gray-500'}`} />
                    <span className="text-xs font-semibold">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div>
            <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest px-3 block mb-3">
              {role === "admin" ? "Hardening & Analytics" : "Hardening & Risk"}
            </span>
            <nav className="space-y-1">
              {section3Items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link 
                    key={item.href} 
                    href={item.href} 
                    className={`flex items-center space-x-3 px-3 py-2 rounded-xl transition-all duration-200 ${
                      isActive 
                        ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/25 shadow-sm" 
                        : "text-gray-400 hover:text-gray-200 hover:bg-white/[0.02]"
                    }`}
                  >
                    <item.icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-gray-500'}`} />
                    <span className="text-xs font-semibold">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="p-4 border-t border-white/[0.06] bg-white/[0.01]">
          <button 
            onClick={handleLogout}
            className="flex items-center space-x-3 p-3 w-full rounded-xl hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-all text-left"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-xs font-semibold">Logout Console</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden z-10 relative">
        {/* Top Navbar */}
        <header className="h-16 glass-panel border-b border-white/[0.06] flex items-center justify-between px-6 bg-white/[0.01] backdrop-blur-md">
          <div className="md:hidden flex items-center space-x-2.5">
            <AuthKitLogo />
            <span className="font-bold text-xs tracking-[0.18em] text-white">SECGUARD</span>
          </div>
          <div className="flex-1"></div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Telemetry Live</span>
            </div>
            <div className="w-7 h-7 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center shadow-inner">
              <span className="text-[10px] font-bold text-indigo-300">{getInitials(user?.name)}</span>
            </div>
          </div>
        </header>

        {/* Dynamic Page content */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          {children}
        </div>
      </main>

      {/* Global real-time alert toast stack — appears on every dashboard page */}
      <RealTimeAlertToasts />
    </div>
  );
}
