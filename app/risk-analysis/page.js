"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Brain, Map, Cpu, Keyboard, Activity, RefreshCw } from "lucide-react";

export default function RiskAnalysisPage() {
  const [selectedFeature, setSelectedFeature] = useState("TYPING");
  const [telemetry, setTelemetry] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTelemetry = async () => {
      try {
        const res = await fetch("/api/user/telemetry");
        if (res.ok) {
          const data = await res.json();
          if (data.success) setTelemetry(data);
        }
      } catch (err) {
        console.error("Risk telemetry fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTelemetry();
  }, []);

  // Derive live values from telemetry
  const avgTypingSpeed = telemetry?.recentActivities?.length > 0 ? "Live" : "No data";
  const lastLoginCity = telemetry?.lastSuspicious?.detail?.split(",")[0] ?? "Unknown City";
  const lastSuspiciousStatus = telemetry?.lastSuspicious?.status ?? "None";
  const trustedDeviceCount = telemetry?.trustedDevices?.length ?? 0;
  const latestDevice = telemetry?.trustedDevices?.[0];
  const riskIndex = telemetry?.riskIndex ?? 0;

  return (
    <DashboardLayout>
      <div className="space-y-6 text-white max-w-5xl mx-auto">
        <div className="flex justify-between items-center border-b border-white/[0.06] pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white select-none">Risk &amp; Feature Telemetry</h1>
            <p className="text-gray-500 text-xs mt-1">Detailed analysis of active feature parameters evaluated by the Isolation Forest classifiers.</p>
          </div>
          {loading && (
            <span className="flex items-center space-x-1.5 text-[10px] text-indigo-400">
              <RefreshCw className="w-3 h-3 animate-spin" />
              <span>Syncing real data...</span>
            </span>
          )}
        </div>

        {/* Feature switcher tabs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { id: "TYPING", label: "Keystroke Cadence", icon: Keyboard, desc: "Monitors millisecond keypress and flight intervals" },
            { id: "GEO", label: "Geovelocity Velocity", icon: Map, desc: "Evaluates impossible physical travel anomalies" },
            { id: "FINGERPRINT", label: "Hardware Hash", icon: Cpu, desc: "Validates Canvas, GPU, and WebGL browser layers" }
          ].map((feat) => (
            <button
              key={feat.id}
              onClick={() => setSelectedFeature(feat.id)}
              className={`p-5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                selectedFeature === feat.id
                  ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/30 shadow-[0_0_25px_rgba(99,102,241,0.1)]"
                  : "bg-[#0d0f17]/50 text-gray-400 border-white/[0.06] hover:border-white/[0.12] hover:text-gray-200"
              }`}
            >
              <div className="flex justify-between items-center w-full">
                <feat.icon className={`w-5 h-5 ${selectedFeature === feat.id ? 'text-indigo-400' : 'text-gray-500'}`} />
                <span className={`px-2 py-0.5 rounded-full text-[8px] font-semibold uppercase tracking-wider ${
                  selectedFeature === feat.id ? 'bg-indigo-500/20 text-indigo-300' : 'bg-white/[0.03] text-gray-500'
                }`}>Active</span>
              </div>
              <div className="mt-4">
                <h3 className="text-xs font-bold tracking-wider uppercase text-white">{feat.label}</h3>
                <p className="text-[10px] text-gray-500 mt-1">{feat.desc}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Selected feature details panel */}
        <div className="glass-panel p-8 rounded-3xl border-white/[0.08] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none"></div>

          {selectedFeature === "TYPING" && (
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <Keyboard className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-semibold tracking-tight text-white">Dynamic Keystroke Pattern Analytics</h3>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed max-w-3xl">
                Every user exhibits a unique typing signature determined by individual motor skills, fingers spacing, and keyboard latency. SecGuard captures keystroke press times and transitions to form a behavior profile.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                <div className="bg-[#0b0c13]/60 border border-white/[0.04] p-5 rounded-2xl">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-3">Model Capture Metrics</span>
                  <div className="space-y-3.5 text-xs text-gray-400">
                    <div className="flex justify-between border-b border-white/[0.03] pb-2">
                      <span>Captured Typing Events:</span>
                      <span className="text-indigo-400 font-semibold">
                        {loading ? "..." : (telemetry ? `${telemetry.recentActivities?.length ?? 0} sessions` : "No data")}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.03] pb-2">
                      <span>Trigger Variance Threshold:</span>
                      <span className="text-indigo-400 font-semibold">{">"} 60% deviation</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Current Risk Index:</span>
                      <span className={`font-semibold ${riskIndex > 5 ? 'text-red-400' : 'text-green-400'}`}>
                        {loading ? "..." : `${riskIndex}/10`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#0b0c13]/60 border border-white/[0.04] p-5 rounded-2xl flex flex-col justify-center items-center text-center">
                  <Brain className="w-8 h-8 text-indigo-400 mb-2" />
                  <span className="text-[11px] text-gray-300 font-semibold">Classification Vector</span>
                  <p className="text-[10px] text-gray-500 mt-1 max-w-xs">Evaluates typing variations using real-time Isolation Forest anomaly scoring via the FastAPI ML microservice.</p>
                </div>
              </div>
            </div>
          )}

          {selectedFeature === "GEO" && (
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <Map className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-semibold tracking-tight text-white">Geographical Speed Velocity (Impossible Travel)</h3>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed max-w-3xl">
                SecGuard processes coordinates from inbound IP lookups and calculates geographical velocity vectors between consecutive credentials. Travel speeds exceeding commercial aircraft limits generate instant MFA challenge responses.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                <div className="bg-[#0b0c13]/60 border border-white/[0.04] p-5 rounded-2xl">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-3">Haversine Velocity Metrics</span>
                  <div className="space-y-3.5 text-xs text-gray-400">
                    <div className="flex justify-between border-b border-white/[0.03] pb-2">
                      <span>Standard Flight Threshold:</span>
                      <span className="text-indigo-400 font-semibold">800 km/h</span>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.03] pb-2">
                      <span>Last Flagged Location:</span>
                      <span className="text-indigo-400 font-semibold">
                        {loading ? "..." : (telemetry?.lastSuspicious ? lastLoginCity : "None on record")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Out-of-Country Penalty:</span>
                      <span className="text-indigo-400 font-semibold">+40 Risk Score</span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#0b0c13]/60 border border-white/[0.04] p-5 rounded-2xl flex flex-col justify-center items-center text-center">
                  <Activity className="w-8 h-8 text-indigo-400 mb-2" />
                  <span className="text-[11px] text-gray-300 font-semibold">Live IP Mapping</span>
                  <p className="text-[10px] text-gray-500 mt-1 max-w-xs">
                    {telemetry?.lastSuspicious
                      ? `Last anomaly: ${telemetry.lastSuspicious.status} at ${telemetry.lastSuspicious.timestamp}`
                      : "No suspicious geo-velocity anomalies detected in your recent sessions."}
                  </p>
                </div>
              </div>
            </div>
          )}

          {selectedFeature === "FINGERPRINT" && (
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <Cpu className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-semibold tracking-tight text-white">Advanced Browser Fingerprint Hashes</h3>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed max-w-3xl">
                SecGuard incorporates browser fingerprint hash indicators (compiled via Canvas drawings, WebGL layers, installed fonts list, and screen resolutions). Modifying hardware parameters triggers progressive risk elevations.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                <div className="bg-[#0b0c13]/60 border border-white/[0.04] p-5 rounded-2xl">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-3">Fingerprint Checkpoints</span>
                  <div className="space-y-3.5 text-xs text-gray-400">
                    <div className="flex justify-between border-b border-white/[0.03] pb-2">
                      <span>Trusted Device Profiles:</span>
                      <span className="text-indigo-400 font-semibold">
                        {loading ? "..." : `${trustedDeviceCount} registered`}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.03] pb-2">
                      <span>Active Device:</span>
                      <span className="text-indigo-400 font-semibold">
                        {loading ? "..." : (latestDevice?.name ?? "Unknown")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Last Anomaly Action:</span>
                      <span className={`font-semibold ${lastSuspiciousStatus === "BLOCKED" ? "text-red-400" : lastSuspiciousStatus === "CHALLENGED" ? "text-yellow-400" : "text-green-400"}`}>
                        {loading ? "..." : lastSuspiciousStatus}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#0b0c13]/60 border border-white/[0.04] p-5 rounded-2xl flex flex-col justify-center items-center text-center">
                  <Cpu className="w-8 h-8 text-indigo-400 mb-2" />
                  <span className="text-[11px] text-gray-300 font-semibold">Device Key Signatures</span>
                  <p className="text-[10px] text-gray-500 mt-1 max-w-xs">
                    {trustedDeviceCount > 0
                      ? `${trustedDeviceCount} cryptographically secured fingerprint profile${trustedDeviceCount > 1 ? "s" : ""} on record.`
                      : "No trusted device fingerprints registered yet. Log in to begin profiling."}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
