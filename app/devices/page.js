"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Laptop, Smartphone, Shield, ShieldCheck, Trash2, KeyRound, PlusCircle, CheckCircle2, Copy } from "lucide-react";

export default function DevicesPage() {
  const [devices, setDevices] = useState([]);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    // Generate high fidelity device logs
    setDevices([
      { id: "dev_1", name: "Apple MacBook Pro 14", type: "desktop", browser: "Safari 17.2", fingerprint: "fp_8a2d1f9c", isTrusted: true, lastUsed: "Active Now", location: "San Francisco, CA", isCurrent: true },
      { id: "dev_2", name: "iPhone 15 Pro Max", type: "mobile", browser: "WebKit Mobile", fingerprint: "fp_3b9e5c1d", isTrusted: true, lastUsed: "2 hours ago", location: "San Francisco, CA", isCurrent: false },
      { id: "dev_3", name: "Lenovo ThinkPad X1 Carbon", type: "desktop", browser: "Chrome 120.0", fingerprint: "fp_f7d2e4a8", isTrusted: false, lastUsed: "3 days ago", location: "Seattle, WA", isCurrent: false }
    ]);
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 3500);
  };

  const revokeDevice = (id, name) => {
    setDevices(devices.filter(d => d.id !== id));
    showToast(`🗑️ Purged device profile: ${name} from database.`);
  };

  const toggleTrust = (id, name, currentTrust) => {
    setDevices(devices.map(d => d.id === id ? { ...d, isTrusted: !d.isTrusted } : d));
    showToast(`${currentTrust ? '🔓 Revoked trust status' : '🛡️ Granted trust clearance'} for ${name}.`);
  };

  const copyToClipboard = (fingerprint) => {
    navigator.clipboard.writeText(fingerprint);
    showToast(`📋 Copied fingerprint [${fingerprint}] to clipboard.`);
  };

  const addCurrentDevice = () => {
    // Prevent duplicate registrations
    if (devices.some(d => d.id === "dev_current")) {
      showToast("⚠️ This browser device profile is already registered and trusted.");
      return;
    }

    const currentDevice = {
      id: "dev_current",
      name: "Local Browser Session",
      type: "desktop",
      browser: "Chrome (Active Agent Console)",
      fingerprint: "fp_agent_45f782e9",
      isTrusted: true,
      lastUsed: "Active Now",
      location: "Local Workspace",
      isCurrent: true
    };

    // Unmark old current device
    const updatedDevices = devices.map(d => d.isCurrent ? { ...d, isCurrent: false } : d);
    setDevices([currentDevice, ...updatedDevices]);
    showToast("🌟 Successfully captured browser footprint & added as trusted device!");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 text-white max-w-5xl mx-auto relative">
        
        {/* Floating Success Toast */}
        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#0d0f17] border border-indigo-500/30 text-white px-5 py-3.5 rounded-2xl shadow-[0_20px_50px_rgba(99,102,241,0.2)] flex items-center space-x-3 transition-all duration-350 animate-bounce">
            <CheckCircle2 className="w-5 h-5 text-indigo-400" />
            <span className="text-xs font-semibold tracking-wide">{toastMessage}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.06] pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white select-none">Trusted Hardware & Fingerprints</h1>
            <p className="text-gray-500 text-xs mt-1">Manage physical hardware profiles allowed to bypass dynamic behavioral verification alerts.</p>
          </div>
          <button 
            onClick={addCurrentDevice}
            className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-[0_4px_15px_rgba(99,102,241,0.2)] hover:scale-102 active:scale-98"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Trust Current Device</span>
          </button>
        </div>

        {/* Device cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {devices.map((device) => (
            <div 
              key={device.id} 
              className={`glass-panel p-6 rounded-2xl border-white/[0.08] relative flex flex-col justify-between hover:border-indigo-500/20 transition-all duration-300 group ${
                device.isCurrent ? 'ring-2 ring-indigo-500/35 border-indigo-500/20 bg-indigo-500/[0.01]' : ''
              }`}
            >
              <div>
                <div className="flex justify-between items-start">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform duration-300">
                    {device.type === "desktop" ? <Laptop className="w-5 h-5" /> : <Smartphone className="w-5 h-5" />}
                  </div>
                  
                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase tracking-wider flex items-center space-x-1 ${
                      device.isTrusted 
                        ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' 
                        : 'bg-white/[0.02] text-gray-500 border-white/[0.06]'
                    }`}>
                      {device.isTrusted ? <ShieldCheck className="w-3 h-3 mr-0.5" /> : <Shield className="w-3 h-3 mr-0.5" />}
                      {device.isTrusted ? 'Trusted' : 'Untrusted'}
                    </span>
                    {device.isCurrent && (
                      <span className="px-2 py-0.5 bg-green-500/10 text-green-400 border border-green-500/20 text-[9px] font-bold rounded-full uppercase tracking-wider animate-pulse">
                        This Device
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <h3 className="text-sm font-semibold text-white tracking-tight">{device.name}</h3>
                  <p className="text-[10px] text-gray-400 mt-0.5">{device.browser}</p>
                </div>

                <div className="mt-4 space-y-2 border-t border-white/[0.04] pt-4 text-[10px] text-gray-500">
                  <div className="flex justify-between items-center">
                    <span>Fingerprint Signature:</span>
                    <button 
                      onClick={() => copyToClipboard(device.fingerprint)}
                      className="font-mono text-indigo-300 hover:text-indigo-200 bg-[#0d0f17]/80 px-2 py-0.5 rounded-md border border-white/[0.06] flex items-center space-x-1 cursor-pointer transition-colors"
                      title="Click to Copy Fingerprint"
                    >
                      <span>{device.fingerprint}</span>
                      <Copy className="w-3 h-3 ml-1 text-gray-500 group-hover:text-indigo-400" />
                    </button>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Used:</span>
                    <span className="text-gray-400">{device.lastUsed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Location Context:</span>
                    <span className="text-gray-400">{device.location}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/[0.04] flex space-x-3">
                <button 
                  onClick={() => toggleTrust(device.id, device.name, device.isTrusted)}
                  className="flex-1 px-3 py-1.5 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded-lg hover:bg-indigo-600 hover:text-white text-[11px] font-semibold transition-all flex items-center justify-center space-x-1"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{device.isTrusted ? 'Revoke Trust' : 'Trust Device'}</span>
                </button>
                <button 
                  onClick={() => revokeDevice(device.id, device.name)}
                  className="px-3 py-1.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-600 hover:text-white text-[11px] font-semibold transition-all flex items-center justify-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
