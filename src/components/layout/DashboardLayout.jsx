import React from "react";
import Link from "next/link";
import { Activity, ShieldAlert, Users, Settings, LogOut, Shield } from "lucide-react";

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 glass-panel border-r border-white/5 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-white/5 flex items-center space-x-3">
          <Shield className="w-8 h-8 text-neon" />
          <h1 className="text-xl font-bold tracking-wider text-white">SEC<span className="neon-text">GUARD</span></h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/dashboard" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-white/5 text-gray-300 hover:text-white transition-colors">
            <Activity className="w-5 h-5" />
            <span>Overview</span>
          </Link>
          <Link href="/dashboard/alerts" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-white/5 text-gray-300 hover:text-white transition-colors">
            <ShieldAlert className="w-5 h-5 text-red-400" />
            <span>Security Alerts</span>
          </Link>
          <Link href="/dashboard/users" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-white/5 text-gray-300 hover:text-white transition-colors">
            <Users className="w-5 h-5" />
            <span>Users</span>
          </Link>
          <Link href="/dashboard/settings" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-white/5 text-gray-300 hover:text-white transition-colors">
            <Settings className="w-5 h-5" />
            <span>Settings</span>
          </Link>
        </nav>
        <div className="p-4 border-t border-white/5">
          <button className="flex items-center space-x-3 p-3 w-full rounded-lg hover:bg-red-500/10 text-gray-300 hover:text-red-400 transition-colors">
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Navbar for Mobile/Extra controls */}
        <header className="h-16 glass-panel border-b border-white/5 flex items-center justify-between px-6">
          <div className="md:hidden flex items-center space-x-2">
            <Shield className="w-6 h-6 text-neon" />
            <span className="font-bold text-white">SECGUARD</span>
          </div>
          <div className="flex-1"></div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-neon animate-pulse"></span>
              <span className="text-sm text-gray-400">System Active</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-gray-800 border border-white/10 flex items-center justify-center">
              <span className="text-xs font-bold">A</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
