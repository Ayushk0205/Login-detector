"use client";

import React, { useState } from "react";
import { KeyRound, ShieldAlert, CheckCircle2, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function MfaPage() {
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (code.length !== 6) {
      setError("Please enter a valid 6-digit verification code.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const urlParams = new URLSearchParams(window.location.search);
      const userId = urlParams.get("userId");

      const res = await fetch("/api/auth/mfa-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, code })
      });

      const data = await res.json();
      setSubmitting(false);

      if (res.ok) {
        setSuccess(true);
        if (data.user) {
          localStorage.setItem("user", JSON.stringify(data.user));
        }
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 1500);
      } else {
        setError(data.error || "Invalid OTP code. Please try again.");
      }
    } catch (err) {
      setSubmitting(false);
      setError("MFA server connection failed. Please try again.");
    }
  };

  return (
    <main className="min-h-screen bg-[#030712] relative overflow-hidden flex items-center justify-center font-sans">
      {/* Spotlight and grid background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/40 via-gray-950 to-black pointer-events-none"></div>
      <div className="absolute inset-0 bg-grid-blueprint opacity-[0.025] pointer-events-none"></div>

      <div className="w-full max-w-[440px] px-6 relative z-10">
        <div className="glass-panel p-8 rounded-3xl border-white/[0.08] relative overflow-hidden">
          {success ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white tracking-tight">Challenge Passed</h3>
                <p className="text-xs text-gray-500 mt-1.5">Verification successful. Loading secure session...</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="text-center space-y-2.5">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-white tracking-tight">Identity Verification Required</h1>
                  <p className="text-[11px] text-gray-500 mt-1 max-w-[280px] mx-auto">
                    Anomalous behavior profile detected. Enter the 6-digit OTP code from your authenticator app.
                  </p>
                </div>
              </div>

              {error && (
                <div className="px-4 py-2.5 bg-red-500/10 border border-red-500/20 text-[11px] text-red-400 rounded-xl flex items-center space-x-2 animate-shake">
                  <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-2">
                <Input
                  label="OTP Verification Code"
                  type="text"
                  placeholder="e.g. 123456"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  className="text-center tracking-[1em] text-lg font-bold"
                />
                <span className="text-[10px] text-gray-500 text-center block">Tip: Use code 123456 to verify in development</span>
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full flex justify-center items-center py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold rounded-xl active:scale-[0.98] transition-all"
              >
                {submitting ? (
                  <RotateCw className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                <span>{submitting ? "Verifying..." : "Verify Code"}</span>
              </Button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
