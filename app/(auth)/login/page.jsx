"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Mail, Lock, ShieldAlert } from "lucide-react";
import { getBrowserFingerprint, getBrowserInfo, getDeviceType } from "@/utils/behaviorTracker";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

export default function LoginPage() {
  const router = useRouter();
  const [loginType, setLoginType] = useState("user"); // "user" | "admin"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Behavior metrics
  const [typingSpeed, setTypingSpeed] = useState(0);
  const startTimeRef = useRef(null);
  const charCountRef = useRef(0);

  const handleKeyDown = () => {
    if (!startTimeRef.current) {
      startTimeRef.current = Date.now();
    }
    charCountRef.current += 1;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Calculate typing speed (ms per character)
    let finalTypingSpeed = 0;
    if (startTimeRef.current && charCountRef.current > 0) {
      const duration = Date.now() - startTimeRef.current;
      finalTypingSpeed = duration / charCountRef.current;
    }
    setTypingSpeed(finalTypingSpeed);

    try {
      const fingerprintId = await getBrowserFingerprint();
      const browser = getBrowserInfo();
      const deviceType = getDeviceType();

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email, 
          password,
          fingerprintId,
          typingSpeed: finalTypingSpeed,
          browser,
          deviceType,
          loginType // Send loginType to restrict console access
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 403 && data.verificationRequired) {
          router.push(`/signup?email=${encodeURIComponent(data.email || email)}&step=verify`);
          return;
        }
        throw new Error(data.error || "Login failed");
      }

      if (data.challengeRequired) {
        router.push(`/mfa?email=${encodeURIComponent(email)}&userId=${data.userId}`);
        return;
      }

      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] relative overflow-hidden flex items-center justify-center p-4">
      {/* Grid Pattern Background */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          backgroundSize: '80px 80px',
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.01) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.01) 1px, transparent 1px)
          `,
          maskImage: 'radial-gradient(ellipse at center, black 60%, transparent 95%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 60%, transparent 95%)'
        }}
      ></div>

      {/* Spotlight Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none z-0"></div>

      <Card className="w-full max-w-[400px] z-10 border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
        <CardContent className="p-8">
          
          {/* Logo Brand Header */}
          <div className="flex flex-col items-center mb-6">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg border mb-3 transition-colors ${
              loginType === "admin"
                ? "bg-gradient-to-tr from-red-600 to-amber-600 border-red-400/20"
                : "bg-gradient-to-tr from-indigo-600 to-purple-600 border-indigo-400/20"
            }`}>
              {loginType === "admin" ? (
                <ShieldAlert className="w-6 h-6 text-white animate-pulse" />
              ) : (
                <ShieldCheck className="w-6 h-6 text-white" />
              )}
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white select-none">
              {loginType === "admin" ? "Admin Command Portal" : "Sign in to SecGuard"}
            </h1>
            <p className="text-gray-500 text-xs mt-1">
              {loginType === "admin" ? "Classified system access only" : "Secure behavioral anomaly protection"}
            </p>
          </div>

          {/* Toggle Options Switcher */}
          <div className="flex p-1 bg-white/[0.02] border border-white/[0.04] rounded-lg mb-6">
            <button
              type="button"
              onClick={() => { setLoginType("user"); setError(""); }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                loginType === "user"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Standard User
            </button>
            <button
              type="button"
              onClick={() => { setLoginType("admin"); setError(""); }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                loginType === "admin"
                  ? "bg-red-600 text-white shadow-sm"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Security Admin
            </button>
          </div>

          {error && (
            <div className="bg-red-500/[0.02] border border-red-500/20 text-red-400 px-4 py-3 rounded-lg mb-6 text-xs transition-all flex items-center">
              <span>{error}</span>
            </div>
          )}

          {/* Admin Warning Banner */}
          {loginType === "admin" && (
            <div className="bg-red-500/[0.03] border border-red-500/20 rounded-lg p-3 mb-5 flex items-start space-x-2">
              <ShieldAlert className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5 animate-pulse" />
              <div className="text-[10px] text-red-400 font-mono leading-relaxed">
                <strong>WARNING: RESTRICTED ACCESS</strong>
                <p className="mt-0.5 text-gray-400">All administrative operations, log reviews, and network vector scans are tracked under geovelocity vector auditing.</p>
              </div>
            </div>
          )}

          {/* User Social Sign-ins */}
          {loginType === "user" && (
            <>
              <div className="space-y-2 mb-5">
                <button 
                  type="button"
                  onClick={() => {}}
                  className="w-full h-10 bg-white/[0.02] border border-white/[0.06] text-gray-300 hover:bg-white/[0.06] rounded-lg flex items-center justify-center text-xs font-medium space-x-2 transition-all active:scale-[0.98]"
                >
                  <span className="w-3.5 h-3.5 bg-red-500/10 text-red-400 rounded-sm flex items-center justify-center text-[9px] font-bold border border-red-500/20">M</span>
                  <span>Continue with Microsoft</span>
                </button>
                <button 
                  type="button"
                  onClick={() => {}}
                  className="w-full h-10 bg-white/[0.02] border border-white/[0.06] text-gray-300 hover:bg-white/[0.06] rounded-lg flex items-center justify-center text-xs font-medium space-x-2 transition-all active:scale-[0.98]"
                >
                  <span className="w-3.5 h-3.5 bg-blue-500/10 text-blue-400 rounded-sm flex items-center justify-center text-[9px] font-bold border border-blue-500/20">G</span>
                  <span>Continue with Google</span>
                </button>
              </div>

              <div className="relative flex py-3 items-center mb-4">
                <div className="flex-grow border-t border-white/[0.04]"></div>
                <span className="flex-shrink mx-4 text-[10px] text-gray-500 uppercase tracking-widest font-semibold">or</span>
                <div className="flex-grow border-t border-white/[0.04]"></div>
              </div>
            </>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              required
              placeholder={loginType === "admin" ? "admin@secguard.com" : "admin@example.com"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            
            <Input
              label="Password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
            />

            <Button
              type="submit"
              disabled={loading}
              className={`w-full mt-2 transition-colors ${
                loginType === "admin" ? "bg-red-600 hover:bg-red-700" : ""
              }`}
            >
              {loading ? "Verifying Matrix..." : "Continue"}
            </Button>
          </form>

          {loginType === "user" && (
            <p className="mt-6 text-center text-xs text-gray-500">
              Don't have an account?{" "}
              <Link href="/signup" className="text-indigo-400 font-medium hover:underline">
                Sign up
              </Link>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

