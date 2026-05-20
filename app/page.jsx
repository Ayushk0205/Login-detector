"use client";

import React from "react";
import Link from "next/link";
import { 
  ShieldCheck, 
  ArrowRight, 
  Keyboard, 
  MapPin, 
  Cpu, 
  Activity, 
  Brain,
  Terminal
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#030712] relative overflow-hidden font-sans text-white">
      {/* Grid Pattern Background */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          backgroundSize: "80px 80px",
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.01) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.01) 1px, transparent 1px)
          `,
          maskImage: "radial-gradient(ellipse at center, black 65%, transparent 95%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 65%, transparent 95%)"
        }}
      ></div>

      {/* Spotlight Glows */}
      <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-indigo-500/10 blur-[130px] rounded-full pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-purple-500/5 blur-[120px] rounded-full pointer-events-none z-0"></div>

      {/* Translucent Navbar */}
      <header className="sticky top-0 z-50 bg-[#030712]/60 backdrop-blur-md border-b border-white/[0.04] transition-all">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 select-none">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 border border-indigo-400/20 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.25)]">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <span className="text-base font-bold tracking-tight text-white">SecGuard <span className="text-xs text-indigo-400 font-mono ml-0.5">AI</span></span>
          </div>

          <nav className="hidden md:flex items-center space-x-8 text-xs font-semibold text-gray-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#engine" className="hover:text-white transition-colors">Risk Telemetry</a>
            <a href="#architecture" className="hover:text-white transition-colors">Architecture</a>
          </nav>

          <div className="flex items-center space-x-4">
            <Link 
              href="/login" 
              className="px-4 py-1.5 bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.06] rounded-xl text-xs font-semibold tracking-wide transition-all"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 pt-16 pb-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Content */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            <div className="inline-flex items-center space-x-2.5 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 rounded-full text-[10px] font-bold tracking-widest uppercase animate-pulse mx-auto lg:mx-0">
              <Activity className="w-3.5 h-3.5" />
              <span>Next-Gen Identity Protection</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1] select-none">
              Behavioral Anomaly & <br className="hidden md:block"/>
              <span className="bg-gradient-to-r from-indigo-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                Suspicious Login
              </span> <br />
              Detection System
            </h1>

            <p className="text-gray-400 text-xs md:text-sm leading-relaxed max-w-xl mx-auto lg:mx-0 select-none">
              Verify credentials passively without extra user friction. SecGuard monitors keystroke cadence speeds, impossible travel geovelocities via Haversine logic, and local hardware fingerprints to block account takeovers.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link 
                href="/login"
                className="inline-flex justify-center items-center px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-xs tracking-wider uppercase rounded-xl transition-all shadow-[0_4px_25px_rgba(99,102,241,0.3)] hover:shadow-[0_4px_35px_rgba(99,102,241,0.5)] active:scale-[0.98]"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
              <a 
                href="#features"
                className="inline-flex justify-center items-center px-6 py-3 bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.06] text-gray-300 hover:text-white font-bold text-xs tracking-wider uppercase rounded-xl transition-all"
              >
                Learn More
              </a>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/[0.04] max-w-lg mx-auto lg:mx-0">
              <div>
                <span className="block text-lg md:text-xl font-bold text-white tracking-tight">98.4%</span>
                <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">MFA Security Rate</span>
              </div>
              <div>
                <span className="block text-lg md:text-xl font-bold text-white tracking-tight">&lt; 4ms</span>
                <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">Rule Processing</span>
              </div>
              <div>
                <span className="block text-lg md:text-xl font-bold text-white tracking-tight">0%</span>
                <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">User Friction</span>
              </div>
            </div>
          </div>

          {/* Hero Telemetry Visual Mockup */}
          <div className="lg:col-span-5 relative">
            <div className="absolute inset-0 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none z-0"></div>
            
            <div className="glass-panel border border-white/[0.08] rounded-3xl p-6 relative z-10 space-y-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)] bg-[#0a0b12]/80 backdrop-blur-xl">
              
              {/* Header Terminal Dot Indicators */}
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
                <div className="flex items-center space-x-2">
                  <Terminal className="w-4 h-4 text-indigo-400" />
                  <span className="text-[10px] font-bold text-gray-400 font-mono tracking-widest">TELEM_SENSOR_01</span>
                </div>
                <div className="flex space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500/60"></span>
                  <span className="w-2 h-2 rounded-full bg-yellow-500/60"></span>
                  <span className="w-2 h-2 rounded-full bg-green-500/60"></span>
                </div>
              </div>

              {/* Anomaly Indicator Monitor */}
              <div className="space-y-4 font-mono text-xs">
                
                {/* Visual Telemetry Pulse Bar */}
                <div className="bg-[#030712] border border-white/[0.04] p-4 rounded-2xl space-y-3 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-green-500/5 rounded-full blur-xl pointer-events-none"></div>
                  
                  <div className="flex justify-between items-center text-[10px] text-gray-500 font-bold tracking-wider">
                    <span>SECURITY SHIELD</span>
                    <span className="text-green-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping"></span>
                      ACTIVE
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-end">
                    <div>
                      <span className="text-[10px] text-gray-500 block">ANOMALY INDEX</span>
                      <span className="text-xl font-bold text-white tracking-tight">0.04%</span>
                    </div>
                    <span className="text-[9px] bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">Secure</span>
                  </div>
                </div>

                {/* Tracking stats logs mock */}
                <div className="space-y-2.5 text-[10px]">
                  <div className="flex justify-between text-gray-400 border-b border-white/[0.03] pb-1.5">
                    <span className="flex items-center gap-1.5"><Keyboard className="w-3.5 h-3.5 text-indigo-400" /> Typing Speed:</span>
                    <span className="text-white font-bold">142 WPM (Normal)</span>
                  </div>
                  
                  <div className="flex justify-between text-gray-400 border-b border-white/[0.03] pb-1.5">
                    <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-indigo-400" /> Geovelocity:</span>
                    <span className="text-white font-bold">0 km/h (Match)</span>
                  </div>

                  <div className="flex justify-between text-gray-400">
                    <span className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-indigo-400" /> Fingerprint:</span>
                    <span className="text-white font-bold">SHA-256 (Trusted)</span>
                  </div>
                </div>

              </div>

            </div>
          </div>

        </div>

        {/* Feature Grid Sections */}
        <section id="features" className="pt-24 space-y-12">
          <div className="text-center max-w-xl mx-auto space-y-3">
            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Deep Defensive Features</h2>
            <p className="text-gray-500 text-xs md:text-sm">SecGuard provides robust and frictionless surveillance pipelines across multiple telemetry layers.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Card 1 */}
            <div className="glass-panel p-6 rounded-2xl border-white/[0.06] bg-[#0a0b12]/40 backdrop-blur-md relative overflow-hidden group hover:border-indigo-500/30 transition-all">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-5">
                <Keyboard className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white tracking-wider uppercase mb-2">Keystroke Cadence</h3>
              <p className="text-gray-500 text-xs leading-relaxed">
                Captures millisecond gaps in key down/up presses to formulate a behavioral motor-skill template of genuine holders.
              </p>
            </div>

            {/* Card 2 */}
            <div className="glass-panel p-6 rounded-2xl border-white/[0.06] bg-[#0a0b12]/40 backdrop-blur-md relative overflow-hidden group hover:border-indigo-500/30 transition-all">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-5">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white tracking-wider uppercase mb-2">Geovelocity Vectors</h3>
              <p className="text-gray-500 text-xs leading-relaxed">
                Uses the physical Haversine geodesic distance formula between successive sessions to flag impossible travels instantly.
              </p>
            </div>

            {/* Card 3 */}
            <div className="glass-panel p-6 rounded-2xl border-white/[0.06] bg-[#0a0b12]/40 backdrop-blur-md relative overflow-hidden group hover:border-indigo-500/30 transition-all">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-5">
                <Brain className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white tracking-wider uppercase mb-2">Dynamic ML Classifiers</h3>
              <p className="text-gray-500 text-xs leading-relaxed">
                Integrates Isolation Forest models for real-time anomaly score generation, triggering automated MFA verification loops.
              </p>
            </div>

          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.04] py-8 text-center text-gray-600 text-[10px] tracking-wider uppercase font-semibold">
        © 2026 SecGuard Security, Inc. All rights reserved. Class-certified ML threat models.
      </footer>
    </div>
  );
}
