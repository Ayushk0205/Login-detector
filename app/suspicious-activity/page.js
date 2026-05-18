"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { ShieldAlert, AlertTriangle, MapPin, Laptop, Clock, ShieldCheck, ShieldOff, CheckCircle2 } from "lucide-react";

export default function SuspiciousActivityPage() {
  const [incidents, setIncidents] = useState([]);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    // Generate high-fidelity live telemetry anomalies
    setIncidents([
      { id: 1, user: "admin@example.com", type: "Anomalous Typing Cadence", risk: 88, location: "Beijing, CN", ip: "114.242.25.10", device: "Chrome / Windows Server", time: "5 mins ago", reasons: ["Keystroke interval variance shifted 120%", "Unusual geographic access jump"], actionTaken: "MFA CHALLENGED", threatLevel: "HIGH" },
      { id: 2, user: "developer@example.com", type: "Impossible Velocity Travel", risk: 94, location: "Berlin, DE", ip: "46.112.5.8", device: "Safari / macOS OS", time: "1 hour ago", reasons: ["Logged in Berlin 22 minutes after San Francisco", "Geographic jump speed exceeds 1,400 km/h"], actionTaken: "AUTO-BLOCKED", threatLevel: "CRITICAL" },
      { id: 3, user: "guest_user@example.com", type: "Repetitive Authentication Burst", risk: 78, location: "Unknown IP", ip: "185.220.101.4", device: "Tor Terminal / Linux", time: "3 hours ago", reasons: ["4 consecutive failed logins in 90 seconds", "Fingerprint identifier mismatch flag"], actionTaken: "ALERT DISPATCHED", threatLevel: "HIGH" }
    ]);
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 3500);
  };

  const handleBlock = (id, ip) => {
    setIncidents(incidents.map(inc => 
      inc.id === id 
        ? { ...inc, actionTaken: "SESSION BLOCKED", threatLevel: "BLOCKED", risk: 100 } 
        : inc
    ));
    showToast(`🔒 Blacklisted IP ${ip} and terminated active session.`);
  };

  const handleUnblock = (id, user) => {
    setIncidents(incidents.map(inc => 
      inc.id === id 
        ? { ...inc, actionTaken: "SECURITY ALLOWED", threatLevel: "RESOLVED", risk: 0 } 
        : inc
    ));
    showToast(`✅ Security bypass granted for user ${user}.`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 text-white max-w-5xl mx-auto relative">
        
        {/* Slid-in Success Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#0d0f17] border border-indigo-500/30 text-white px-5 py-3.5 rounded-2xl shadow-[0_20px_50px_rgba(99,102,241,0.2)] flex items-center space-x-3 transition-all duration-350 animate-bounce">
            <CheckCircle2 className="w-5 h-5 text-indigo-400" />
            <span className="text-xs font-semibold tracking-wide">{toastMessage}</span>
          </div>
        )}

        <div className="flex justify-between items-center border-b border-white/[0.06] pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white select-none">Suspicious Security Anomaly Logs</h1>
            <p className="text-gray-500 text-xs mt-1">Real-time behavior analytics tracking impossible travel velocity, typing variances, and credential bursts.</p>
          </div>
          <div className="px-3.5 py-1 bg-red-500/10 border border-red-500/20 rounded-full text-[10px] font-semibold text-red-400 uppercase tracking-wider animate-pulse flex items-center space-x-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{incidents.filter(i => i.threatLevel !== "RESOLVED" && i.threatLevel !== "BLOCKED").length} Active Alerts</span>
          </div>
        </div>

        {/* Dynamic Threat Feed */}
        <div className="grid grid-cols-1 gap-5">
          {incidents.map((inc) => {
            const isResolved = inc.threatLevel === "RESOLVED";
            const isBlocked = inc.threatLevel === "BLOCKED";

            return (
              <div 
                key={inc.id} 
                className={`glass-panel p-6 rounded-2xl border-white/[0.08] relative overflow-hidden transition-all duration-350 group ${
                  isBlocked ? 'border-red-500/15 bg-red-500/[0.01]' : 
                  isResolved ? 'border-indigo-500/15 bg-indigo-500/[0.01]' : 
                  'hover:border-indigo-500/20'
                }`}
              >
                {/* Visual left indicators based on threat */}
                <div className={`absolute top-0 left-0 w-[3px] h-full ${
                  isBlocked ? 'bg-red-600' :
                  isResolved ? 'bg-indigo-400' :
                  'bg-red-500'
                }`}></div>
                
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                  <div className="flex items-start space-x-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-105 ${
                      isBlocked ? 'bg-red-500/10 border border-red-500/20 text-red-500' :
                      isResolved ? 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-400' :
                      'bg-red-500/10 border border-red-500/20 text-red-400'
                    }`}>
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-sm font-semibold text-white tracking-tight">{inc.type}</h3>
                        <span className={`px-2 py-0.5 border text-[9px] font-bold rounded-full uppercase tracking-wider ${
                          isBlocked ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                          isResolved ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                          'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                          {inc.threatLevel} ({inc.risk}%)
                        </span>
                        <span className={`px-2.5 py-0.5 border text-[9px] font-bold rounded-full uppercase tracking-wider ${
                          isBlocked ? 'bg-red-600/20 text-red-400 border-red-600/30' :
                          isResolved ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' :
                          'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                        }`}>
                          Action taken: {inc.actionTaken}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1.5">User account: <span className="text-gray-300 font-medium">{inc.user}</span></p>
                      
                      {/* Anomaly reasons */}
                      <div className="mt-3">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Reason for detection</span>
                        <ul className="space-y-1">
                          {inc.reasons.map((r, idx) => (
                            <li key={idx} className="text-[10px] text-gray-400 flex items-center">
                              <span className={`w-1 h-1 rounded-full mr-2 ${isBlocked ? 'bg-red-500' : isResolved ? 'bg-indigo-400' : 'bg-red-400'}`}></span>
                              {r}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col text-right justify-between h-full min-w-[200px] border-t md:border-t-0 border-white/[0.05] pt-3 md:pt-0">
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-gray-400 flex items-center justify-end"><MapPin className="w-3.5 h-3.5 mr-1.5 text-gray-500" /> {inc.location} ({inc.ip})</span>
                      <span className="text-[10px] text-gray-400 flex items-center justify-end"><Laptop className="w-3.5 h-3.5 mr-1.5 text-gray-500" /> {inc.device}</span>
                      <span className="text-[10px] text-gray-500 flex items-center justify-end"><Clock className="w-3.5 h-3.5 mr-1.5 text-gray-600" /> {inc.time}</span>
                    </div>
                    
                    {/* Block / Unblock Operational Actions */}
                    <div className="mt-4 flex space-x-2 justify-end">
                      {!isBlocked && !isResolved && (
                        <>
                          <button 
                            onClick={() => handleBlock(inc.id, inc.ip)}
                            className="px-3 py-1.5 bg-red-600/10 text-red-400 border border-red-600/20 rounded-lg hover:bg-red-600 hover:text-white text-[11px] font-semibold transition-all flex items-center space-x-1"
                          >
                            <ShieldOff className="w-3.5 h-3.5" />
                            <span>Block Session</span>
                          </button>
                          <button 
                            onClick={() => handleUnblock(inc.id, inc.user)}
                            className="px-3 py-1.5 bg-indigo-600/10 text-indigo-300 border border-indigo-600/20 rounded-lg hover:bg-indigo-600 hover:text-white text-[11px] font-semibold transition-all flex items-center space-x-1"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Unblock / Trust</span>
                          </button>
                        </>
                      )}
                      
                      {isBlocked && (
                        <button 
                          onClick={() => handleUnblock(inc.id, inc.user)}
                          className="px-3 py-1.5 bg-indigo-600/10 text-indigo-300 border border-indigo-600/20 rounded-lg hover:bg-indigo-600 hover:text-white text-[11px] font-semibold transition-all flex items-center space-x-1"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Unblock Session</span>
                        </button>
                      )}

                      {isResolved && (
                        <button 
                          onClick={() => handleBlock(inc.id, inc.ip)}
                          className="px-3 py-1.5 bg-red-600/10 text-red-400 border border-red-600/20 rounded-lg hover:bg-red-600 hover:text-white text-[11px] font-semibold transition-all flex items-center space-x-1"
                        >
                          <ShieldOff className="w-3.5 h-3.5" />
                          <span>Block Session</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
