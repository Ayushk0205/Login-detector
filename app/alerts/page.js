"use client";

import React, { useState, useEffect, useCallback } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { ShieldAlert, MapPin, Clock, Laptop, CheckCircle2, Wifi, RefreshCw } from "lucide-react";

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [liveStatus, setLiveStatus] = useState("connecting"); // "connecting" | "live" | "reconnecting"

  const fetchAlerts = useCallback(async () => {
    try {
      const res = await fetch("/api/alerts");
      const data = await res.json();
      if (data.alerts) {
        setAlerts(data.alerts);
      }
    } catch (err) {
      console.error("Failed to load alerts:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  // SSE real-time subscription — new alerts prepended to the table instantly
  useEffect(() => {
    let es;
    const connect = () => {
      setLiveStatus("connecting");
      es = new EventSource("/api/alerts/stream");

      es.onmessage = (e) => {
        try {
          const payload = JSON.parse(e.data);
          if (payload.type === "connected") {
            setLiveStatus("live");
          } else if (payload.type === "new_alerts" && payload.alerts?.length > 0) {
            setLiveStatus("live");
            setAlerts(prev => {
              const existingIds = new Set(prev.map(a => a._id));
              const incoming = payload.alerts.filter(a => !existingIds.has(a._id));
              return [...incoming, ...prev];
            });
          }
        } catch (_) {}
      };

      es.onerror = () => {
        setLiveStatus("reconnecting");
        es.close();
        setTimeout(connect, 5000);
      };
    };
    connect();
    return () => { if (es) es.close(); };
  }, []);

  const resolveAlert = async (id) => {
    try {
      const res = await fetch("/api/alerts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertId: id, resolved: true }),
      });
      if (res.ok) {
        setAlerts(alerts.map((a) => (a._id === id ? { ...a, resolved: true } : a)));
      }
    } catch (err) {
      console.error("Failed to resolve alert:", err);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 text-white max-w-6xl mx-auto">
        <div className="flex justify-between items-center border-b border-white/[0.06] pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white select-none">Security Incidents & Threat Center</h1>
            <p className="text-gray-500 text-xs mt-1">Review active and resolved behavioral threat alerts, geovelocity anomalies, and multi-failure sessions.</p>
          </div>
          <div className="flex items-center space-x-3">
            {/* Live SSE status badge */}
            <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border text-[10px] font-bold uppercase tracking-wider ${
              liveStatus === "live" 
                ? "bg-green-500/10 border-green-500/20 text-green-400"
                : liveStatus === "reconnecting"
                ? "bg-yellow-500/10 border-yellow-500/20 text-yellow-400"
                : "bg-white/[0.03] border-white/[0.08] text-gray-500"
            }`}>
              {liveStatus === "live" ? (
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              ) : liveStatus === "reconnecting" ? (
                <RefreshCw className="w-3 h-3 animate-spin" />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-pulse" />
              )}
              <span>{liveStatus === "live" ? "Live Stream" : liveStatus === "reconnecting" ? "Reconnecting..." : "Connecting..."}</span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-gray-500 text-xs">
            <span className="animate-pulse">Loading active threats...</span>
          </div>
        ) : alerts.length === 0 ? (
          <div className="glass-panel p-16 rounded-2xl border-white/[0.08] flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white tracking-tight">Security Environment Secure</h3>
              <p className="text-xs text-gray-500 mt-1 max-w-xs">All registered behavior tracks are clean. No anomaly logs are currently flagged.</p>
            </div>
          </div>
        ) : (
          <div className="glass-panel p-6 rounded-2xl border-white/[0.08]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.06] text-gray-500 text-xs font-semibold uppercase tracking-wider">
                    <th className="pb-3 px-4">Account Profile</th>
                    <th className="pb-3 px-4">Alert Trigger</th>
                    <th className="pb-3 px-4">Risk Severity</th>
                    <th className="pb-3 px-4">Location & Device</th>
                    <th className="pb-3 px-4">Logged Time</th>
                    <th className="pb-3 px-4 text-right">Resolve State</th>
                  </tr>
                </thead>
                <tbody>
                  {alerts.map((alert) => (
                    <tr key={alert._id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors group">
                      <td className="py-4 px-4 text-white text-xs font-semibold">
                        {alert.userId?.name || "Suspicious Guest"}
                        <span className="block text-[10px] text-gray-500 font-normal">{alert.userId?.email || "anonymous"}</span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="flex items-center space-x-2">
                          <ShieldAlert className={`w-4 h-4 ${alert.riskScore > 70 ? 'text-red-400' : 'text-yellow-400'}`} />
                          <span className="text-xs text-gray-300 font-medium">{alert.type.replace(/_/g, ' ')}</span>
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          alert.riskScore > 70 ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                        }`}>
                          {alert.riskScore}% Risk
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-col space-y-1">
                          <span className="text-[10px] text-gray-500 flex items-center">
                            <MapPin className="w-3 h-3 mr-1 text-gray-600" /> 
                            {alert.logId?.location?.city || "Unknown City"}, {alert.logId?.location?.country || "US"} ({alert.logId?.ipAddress || "127.0.0.1"})
                          </span>
                          <span className="text-[10px] text-gray-500 flex items-center">
                            <Laptop className="w-3 h-3 mr-1 text-gray-600" /> 
                            {alert.logId?.browser || "Browser"} / {alert.logId?.deviceType || "Desktop"}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-xs text-gray-500">
                        <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1.5 text-gray-600" /> {new Date(alert.timestamp).toLocaleTimeString()}</span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        {alert.resolved ? (
                          <span className="px-2 py-1 bg-green-500/10 text-green-400 border border-green-500/20 text-[10px] font-semibold rounded-lg">
                            Resolved
                          </span>
                        ) : (
                          <button 
                            onClick={() => resolveAlert(alert._id)}
                            className="px-3 py-1 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded-lg hover:bg-indigo-600 hover:text-white text-xs font-semibold transition-all"
                          >
                            Resolve Alert
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
