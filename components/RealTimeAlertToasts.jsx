"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ShieldAlert, ShieldX, AlertTriangle, Fingerprint, Globe, Lock, Wifi, Zap, X, ExternalLink } from "lucide-react";
import Link from "next/link";

const ALERT_CONFIG = {
  BRUTE_FORCE:         { icon: ShieldX,      color: "red",    label: "Brute Force Attack",        severity: "CRITICAL" },
  CREDENTIAL_STUFFING: { icon: Zap,          color: "red",    label: "Credential Stuffing",        severity: "CRITICAL" },
  IP_BLACKLIST:        { icon: Globe,         color: "red",    label: "Blacklisted IP Detected",    severity: "HIGH"     },
  ACCOUNT_LOCKED:      { icon: Lock,          color: "red",    label: "Account Locked",             severity: "HIGH"     },
  IMPOSSIBLE_TRAVEL:   { icon: Globe,         color: "orange", label: "Impossible Travel",          severity: "HIGH"     },
  ANOMALOUS_BEHAVIOR:  { icon: ShieldAlert,   color: "orange", label: "Anomalous Behavior",         severity: "MEDIUM"   },
  NEW_DEVICE:          { icon: Fingerprint,   color: "yellow", label: "New Device Detected",        severity: "MEDIUM"   },
  VPN_USAGE:           { icon: Wifi,          color: "yellow", label: "VPN / Proxy Usage",          severity: "LOW"      },
  HIGH_RISK_LOCATION:  { icon: Globe,         color: "yellow", label: "High-Risk Location",         severity: "MEDIUM"   },
  MULTIPLE_FAILURES:   { icon: AlertTriangle, color: "blue",   label: "Multiple Login Failures",    severity: "LOW"      },
};

const COLOR_CLASSES = {
  red:    { bg: "bg-red-500/10",    border: "border-red-500/30",    icon: "text-red-400",    bar: "bg-red-500",    badge: "bg-red-500/20 text-red-300"    },
  orange: { bg: "bg-orange-500/10", border: "border-orange-500/30", icon: "text-orange-400", bar: "bg-orange-500", badge: "bg-orange-500/20 text-orange-300" },
  yellow: { bg: "bg-yellow-500/10", border: "border-yellow-500/30", icon: "text-yellow-400", bar: "bg-yellow-500", badge: "bg-yellow-500/20 text-yellow-300" },
  blue:   { bg: "bg-indigo-500/10", border: "border-indigo-500/30", icon: "text-indigo-400", bar: "bg-indigo-500", badge: "bg-indigo-500/20 text-indigo-300" },
};

function AlertToastCard({ alert, onDismiss }) {
  const config = ALERT_CONFIG[alert.type] || ALERT_CONFIG.ANOMALOUS_BEHAVIOR;
  const colors = COLOR_CLASSES[config.color];
  const Icon = config.icon;

  const userName = alert.userId?.name || "Unknown User";
  const userEmail = alert.userId?.email || "";
  const ipAddress = alert.logId?.ipAddress || alert.ipAddress || "Unknown IP";
  const browser = alert.logId?.browser || "Unknown Browser";
  const riskScore = alert.riskScore || 0;
  const timeStr = new Date(alert.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  return (
    <div
      className={`
        relative w-[360px] rounded-2xl border backdrop-blur-xl overflow-hidden
        shadow-[0_20px_60px_rgba(0,0,0,0.5)] 
        animate-[slideInRight_0.35s_cubic-bezier(0.34,1.56,0.64,1)_forwards]
        ${colors.bg} ${colors.border}
      `}
      style={{ background: "rgba(8,9,18,0.92)" }}
    >
      {/* Severity color bar on left */}
      <div className={`absolute top-0 left-0 w-[3px] h-full ${colors.bar}`} />

      {/* Content */}
      <div className="p-4 pl-5">
        {/* Header row */}
        <div className="flex items-start justify-between mb-2.5">
          <div className="flex items-center space-x-2.5">
            <div className={`p-1.5 rounded-lg ${colors.bg} border ${colors.border}`}>
              <Icon className={`w-4 h-4 ${colors.icon}`} />
            </div>
            <div>
              <span className={`text-[9px] font-bold uppercase tracking-[0.15em] px-2 py-0.5 rounded-full ${colors.badge}`}>
                {config.severity}
              </span>
              <h4 className="text-[12px] font-bold text-white mt-0.5 tracking-tight">{config.label}</h4>
            </div>
          </div>
          <button
            onClick={() => onDismiss(alert._id)}
            className="p-1 rounded-lg text-gray-500 hover:text-white hover:bg-white/[0.08] transition-colors flex-shrink-0 mt-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* User + details */}
        <div className="space-y-1.5 mb-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-gray-400">Account:</span>
            <span className="text-white font-semibold">{userName}</span>
          </div>
          {userEmail && (
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-gray-400">Email:</span>
              <span className="text-gray-300 font-mono text-[10px]">{userEmail}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-gray-400">Source IP:</span>
            <span className="text-white font-mono text-[10px]">{ipAddress}</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-gray-400">Risk Score:</span>
            <span className={`font-bold text-[11px] ${riskScore >= 70 ? "text-red-400" : riskScore >= 35 ? "text-yellow-400" : "text-indigo-400"}`}>
              {riskScore}%
            </span>
          </div>
        </div>

        {/* Footer: timestamp + action link */}
        <div className="flex items-center justify-between border-t border-white/[0.05] pt-2.5">
          <span className="text-[9px] text-gray-500 font-mono">⏱ {timeStr}</span>
          <Link
            href="/alerts"
            className={`text-[10px] font-bold flex items-center space-x-1 ${colors.icon} hover:opacity-80 transition-opacity`}
            onClick={() => onDismiss(alert._id)}
          >
            <span>View in Inbox</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Auto-dismiss progress bar */}
      <div className="h-[2px] w-full bg-white/[0.04]">
        <div
          className={`h-full ${colors.bar} opacity-60 animate-[shrink_8s_linear_forwards]`}
        />
      </div>
    </div>
  );
}

export default function RealTimeAlertToasts() {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts(prev => prev.filter(t => t._id !== id));
  }, []);

  useEffect(() => {
    let es;
    let retryTimeout;

    const connect = () => {
      es = new EventSource("/api/alerts/stream");

      es.onmessage = (e) => {
        try {
          const payload = JSON.parse(e.data);
          if (payload.type === "new_alerts" && payload.alerts?.length > 0) {
            setToasts(prev => {
              // Deduplicate: avoid showing the same alert twice
              const existingIds = new Set(prev.map(t => t._id));
              const incoming = payload.alerts.filter(a => !existingIds.has(a._id));
              if (incoming.length === 0) return prev;

              // Append new alerts, cap at 5 visible at once
              const updated = [...incoming.reverse(), ...prev].slice(0, 5);
              return updated;
            });
          }
        } catch (_) {}
      };

      es.onerror = () => {
        es.close();
        // Reconnect after 5s if connection drops
        retryTimeout = setTimeout(connect, 5000);
      };
    };

    connect();

    return () => {
      if (es) es.close();
      if (retryTimeout) clearTimeout(retryTimeout);
    };
  }, []);

  // Auto-dismiss each toast after 8 seconds
  useEffect(() => {
    if (toasts.length === 0) return;
    const timer = setTimeout(() => {
      setToasts(prev => prev.slice(0, prev.length - 1));
    }, 8000);
    return () => clearTimeout(timer);
  }, [toasts]);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col-reverse space-y-3 space-y-reverse pointer-events-none">
      {toasts.map(alert => (
        <div key={alert._id} className="pointer-events-auto">
          <AlertToastCard alert={alert} onDismiss={dismiss} />
        </div>
      ))}
    </div>
  );
}
