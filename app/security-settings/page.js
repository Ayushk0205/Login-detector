"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { ShieldAlert, KeyRound, Bell, Mail, ToggleLeft, ToggleRight, Radio, Sliders, Clock, Lock, Globe, Plus, X, CheckCircle2 } from "lucide-react";

export default function SecuritySettingsPage() {
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [mlSensitivity, setMlSensitivity] = useState("MEDIUM");
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifySlack, setNotifySlack] = useState(false);
  const [notifySms, setNotifySms] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState("1h");
  
  // Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Trusted IPs State
  const [trustedIps, setTrustedIps] = useState([
    { id: 1, range: "192.168.1.0/24", description: "Local Subnet" },
    { id: 2, range: "10.0.0.0/8", description: "Corporate VPN Gateway" }
  ]);
  const [newIpRange, setNewIpRange] = useState("");
  const [newIpDesc, setNewIpDesc] = useState("");

  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 3500);
  };

  const handleMfaToggle = () => {
    const nextState = !mfaEnabled;
    setMfaEnabled(nextState);
    showToast(nextState ? "🔐 Multi-Factor Authentication enabled globally." : "⚠️ MFA verification disabled.");
  };

  const handleSessionTimeoutChange = (e) => {
    const value = e.target.value;
    setSessionTimeout(value);
    showToast(`⏱️ Console idle timeout set to: ${e.target.options[e.target.selectedIndex].text}`);
  };

  const handlePasswordUpdate = (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast("❌ Please fill in all password fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("❌ New passwords do not match.");
      return;
    }
    if (newPassword.length < 8) {
      showToast("❌ Password must be at least 8 characters long.");
      return;
    }
    // Simulate successful password update
    showToast("🔑 Password updated successfully!");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleAddIpRange = (e) => {
    e.preventDefault();
    if (!newIpRange) {
      showToast("❌ Please input a valid IP range or CIDR block.");
      return;
    }
    
    // Add new trusted range to state
    const newEntry = {
      id: Date.now(),
      range: newIpRange,
      description: newIpDesc || "Custom Rule"
    };

    setTrustedIps([...trustedIps, newEntry]);
    showToast(`🛡️ Added secure IP range: ${newIpRange}`);
    setNewIpRange("");
    setNewIpDesc("");
  };

  const handleRemoveIpRange = (id, range) => {
    setTrustedIps(trustedIps.filter(item => item.id !== id));
    showToast(`🗑️ Purged trusted IP rule: ${range}`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 text-white max-w-6xl mx-auto relative">
        
        {/* Floating Success Toast */}
        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#0d0f17] border border-indigo-500/30 text-white px-5 py-3.5 rounded-2xl shadow-[0_20px_50px_rgba(99,102,241,0.2)] flex items-center space-x-3 transition-all duration-350 animate-bounce">
            <CheckCircle2 className="w-5 h-5 text-indigo-400" />
            <span className="text-xs font-semibold tracking-wide">{toastMessage}</span>
          </div>
        )}

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white select-none">Global Security Settings</h1>
          <p className="text-gray-500 text-xs mt-1">Configure behavioral sensitivity metrics, two-factor authentication, and outbound security channels.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT COLUMN: Controls, MFA, Preferences (col-span-7) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Multi-Factor Authentication */}
            <div className="glass-panel p-6 rounded-2xl border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">Multi-Factor Authentication (MFA)</h3>
                  <p className="text-xs text-gray-500 mt-1 max-w-md">Enforce verification challenges on login attempts flagged by high geolocation velocity or typing dynamics deviations.</p>
                </div>
              </div>
              <button 
                onClick={handleMfaToggle}
                className="focus:outline-none transition-colors"
              >
                {mfaEnabled ? (
                  <ToggleRight className="w-12 h-12 text-indigo-400 cursor-pointer" />
                ) : (
                  <ToggleLeft className="w-12 h-12 text-gray-600 cursor-pointer" />
                )}
              </button>
            </div>

            {/* Session Timeout Selector */}
            <div className="glass-panel p-6 rounded-2xl border-white/[0.08] space-y-4">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="flex-grow">
                  <h3 className="text-sm font-semibold text-white tracking-tight">Console Session Timeout</h3>
                  <p className="text-xs text-gray-500 mt-1">Determine how long an administrative session remains idle before auto-terminating.</p>
                </div>
              </div>
              
              <div className="pt-2">
                <select 
                  value={sessionTimeout}
                  onChange={handleSessionTimeoutChange}
                  className="bg-[#0d0f17]/60 border border-white/[0.08] rounded-xl px-4 py-2.5 text-xs text-gray-300 focus:outline-none focus:border-indigo-500/50 cursor-pointer w-full"
                >
                  <option value="15m">15 Minutes (High Security)</option>
                  <option value="30m">30 Minutes</option>
                  <option value="1h">1 Hour (Standard)</option>
                  <option value="4h">4 Hours</option>
                  <option value="24h">24 Hours (Developer Mode)</option>
                </select>
              </div>
            </div>

            {/* Outbound Alerts */}
            <div className="glass-panel p-6 rounded-2xl border-white/[0.08] space-y-4">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">Security Incident Channels</h3>
                  <p className="text-xs text-gray-500 mt-1 max-w-md">Select notification networks immediately notified when behavioral logins are challenged or blocked.</p>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between p-3.5 bg-[#0d0f17]/30 border border-white/[0.04] rounded-xl hover:border-white/[0.08] transition-colors">
                  <span className="text-xs text-gray-300 flex items-center"><Mail className="w-4 h-4 mr-2.5 text-gray-500" /> Dispatch Outbound Email Alerts</span>
                  <button onClick={() => { setNotifyEmail(!notifyEmail); showToast(notifyEmail ? "Outbound Email notifications disabled." : "Outbound Email notifications active."); }} className="focus:outline-none">
                    {notifyEmail ? <ToggleRight className="w-10 h-10 text-indigo-400 cursor-pointer" /> : <ToggleLeft className="w-10 h-10 text-gray-700 cursor-pointer" />}
                  </button>
                </div>
                <div className="flex items-center justify-between p-3.5 bg-[#0d0f17]/30 border border-white/[0.04] rounded-xl hover:border-white/[0.08] transition-colors">
                  <span className="text-xs text-gray-300 flex items-center"><ShieldAlert className="w-4 h-4 mr-2.5 text-gray-500" /> Dispatch Slack Incident Webhooks</span>
                  <button onClick={() => { setNotifySlack(!notifySlack); showToast(notifySlack ? "Slack Webhook notifications disabled." : "Slack Webhooks integrated & active."); }} className="focus:outline-none">
                    {notifySlack ? <ToggleRight className="w-10 h-10 text-indigo-400 cursor-pointer" /> : <ToggleLeft className="w-10 h-10 text-gray-700 cursor-pointer" />}
                  </button>
                </div>
                <div className="flex items-center justify-between p-3.5 bg-[#0d0f17]/30 border border-white/[0.04] rounded-xl hover:border-white/[0.08] transition-colors">
                  <span className="text-xs text-gray-300 flex items-center"><KeyRound className="w-4 h-4 mr-2.5 text-gray-500" /> Send Security SMS Notifications</span>
                  <button onClick={() => { setNotifySms(!notifySms); showToast(notifySms ? "SMS alerts disabled." : "SMS emergency alerts enabled."); }} className="focus:outline-none">
                    {notifySms ? <ToggleRight className="w-10 h-10 text-indigo-400 cursor-pointer" /> : <ToggleLeft className="w-10 h-10 text-gray-700 cursor-pointer" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Dynamic ML Modeling Sensitivity */}
            <div className="glass-panel p-6 rounded-2xl border-white/[0.08] space-y-4">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">Machine Learning Scoring Sensitivity</h3>
                  <p className="text-xs text-gray-500 mt-1 max-w-md">Adjust anomaly threshold weights for the Isolation Forest classifiers. Higher sensitivity triggers locks on minor timing deviations.</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-2">
                {["LOW", "MEDIUM", "HIGH"].map((level) => (
                  <button
                    key={level}
                    onClick={() => { setMlSensitivity(level); showToast(`ML Scoring Sensitivity adjusted to: ${level}`); }}
                    className={`py-3 px-4 rounded-xl border text-xs font-semibold uppercase tracking-wider transition-all flex flex-col items-center justify-center space-y-1.5 ${
                      mlSensitivity === level
                        ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.15)]"
                        : "bg-[#0d0f17]/50 text-gray-500 border-white/[0.06] hover:border-white/[0.12] hover:text-gray-300"
                    }`}
                  >
                    <Radio className={`w-4 h-4 ${mlSensitivity === level ? 'text-indigo-400' : 'text-gray-600'}`} />
                    <span>{level} Threshold</span>
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Password Update, Trusted IP Ranges (col-span-5) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Password Update Form */}
            <div className="glass-panel p-6 rounded-2xl border-white/[0.08] space-y-4">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">Password Security Policy</h3>
                  <p className="text-xs text-gray-500 mt-1">Ensure passwords have minimum length (8 chars) and complex characters.</p>
                </div>
              </div>

              <form onSubmit={handlePasswordUpdate} className="space-y-3 pt-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Current Password</label>
                  <input 
                    type="password" 
                    placeholder="••••••••••••"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full bg-[#0d0f17]/60 border border-white/[0.08] rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">New Password</label>
                  <input 
                    type="password" 
                    placeholder="••••••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-[#0d0f17]/60 border border-white/[0.08] rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Confirm New Password</label>
                  <input 
                    type="password" 
                    placeholder="••••••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-[#0d0f17]/60 border border-white/[0.08] rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold uppercase transition-all tracking-wider shadow-[0_4px_15px_rgba(99,102,241,0.15)] active:scale-98"
                >
                  Update Password
                </button>
              </form>
            </div>

            {/* Trusted IPs Management */}
            <div className="glass-panel p-6 rounded-2xl border-white/[0.08] space-y-4">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">Trusted IP Gateways</h3>
                  <p className="text-xs text-gray-500 mt-1">Configure secure static IP subnets or corporate CIDRs that ignore geovelocity alerts.</p>
                </div>
              </div>

              {/* IP Adder Form */}
              <form onSubmit={handleAddIpRange} className="flex gap-2 pt-2">
                <div className="flex-1 space-y-1.5">
                  <input 
                    type="text" 
                    placeholder="CIDR Range (e.g. 192.168.1.0/24)"
                    value={newIpRange}
                    onChange={(e) => setNewIpRange(e.target.value)}
                    className="w-full bg-[#0d0f17]/60 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                  />
                  <input 
                    type="text" 
                    placeholder="Description (e.g. Home Wi-Fi)"
                    value={newIpDesc}
                    onChange={(e) => setNewIpDesc(e.target.value)}
                    className="w-full bg-[#0d0f17]/60 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
                <button 
                  type="submit"
                  className="px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl flex items-center justify-center transition-all h-20 shadow-[0_4px_15px_rgba(99,102,241,0.15)]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>

              {/* IP List */}
              <div className="space-y-2 pt-2 border-t border-white/[0.04]">
                <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Configured Subnets</span>
                
                {trustedIps.length === 0 ? (
                  <div className="text-center py-4 text-gray-500 text-xs">No trusted subnets registered.</div>
                ) : (
                  trustedIps.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-2.5 bg-[#0d0f17]/40 border border-white/[0.04] rounded-xl hover:border-white/[0.08] transition-colors group">
                      <div>
                        <span className="text-xs text-white font-semibold font-mono block">{item.range}</span>
                        <span className="text-[10px] text-gray-500 block">{item.description}</span>
                      </div>
                      <button 
                        onClick={() => handleRemoveIpRange(item.id, item.range)}
                        className="p-1 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                        title="Remove IP Rule"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>

      </div>
    </DashboardLayout>
  );
}
