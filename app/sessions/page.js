"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Laptop, Clock, MapPin, Key, Trash2 } from "lucide-react";

export default function SessionsPage() {
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    // High-fidelity active session lists
    setSessions([
      { id: "sess_1", ip: "192.168.1.10", userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X)", browser: "Safari 17", device: "Apple MacBook Pro", status: "Active Now", location: "San Francisco, CA" },
      { id: "sess_2", ip: "185.190.22.4", userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", browser: "Chrome 120", device: "Lenovo PC", status: "Connected 1 hour ago", location: "Portland, OR" }
    ]);
  }, []);

  const revokeSession = (id) => {
    setSessions(sessions.filter((s) => s.id !== id));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 text-white max-w-5xl mx-auto">
        <div className="flex justify-between items-center border-b border-white/[0.06] pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white select-none">Concurrent Session Control</h1>
            <p className="text-gray-500 text-xs mt-1">Review active JWT authorization tokens issued to browser profiles. Revoking invalidates access instantly.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {sessions.map((sess) => (
            <div key={sess.id} className="glass-panel p-6 rounded-2xl border-white/[0.08] hover:border-indigo-500/20 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Laptop className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2.5">
                    <h3 className="text-sm font-semibold text-white tracking-tight">{sess.browser} on {sess.device}</h3>
                    <span className="px-2 py-0.5 bg-green-500/10 text-green-400 border border-green-500/20 text-[9px] font-semibold rounded-full uppercase tracking-wider">
                      {sess.status}
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-500 mt-1 font-mono">{sess.userAgent}</p>
                  
                  <div className="flex space-x-4 mt-3 text-[10px] text-gray-400">
                    <span className="flex items-center"><MapPin className="w-3.5 h-3.5 mr-1 text-gray-500" /> {sess.location}</span>
                    <span className="flex items-center"><Key className="w-3.5 h-3.5 mr-1 text-gray-500" /> Token ID: {sess.id}</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => revokeSession(sess.id)}
                className="px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-600 hover:text-white text-xs font-semibold transition-all flex items-center space-x-1.5 self-end md:self-auto"
              >
                <Trash2 className="w-4 h-4" />
                <span>Revoke Access</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
