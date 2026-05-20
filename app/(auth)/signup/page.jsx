"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, ArrowLeft, RotateCw, CheckCircle2, KeyRound } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

export default function SignupPage() {
  const router = useRouter();
  
  // Step navigation: "signup" | "verify"
  const [step, setStep] = useState("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  
  // Alert states
  const [error, setError] = useState("");
  const [resendSuccess, setResendSuccess] = useState("");
  
  // UX states
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  
  // Resend Timer states
  const [resendTimer, setResendTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  // Check URL params for pre-filling email and step
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const emailParam = params.get("email");
      const stepParam = params.get("step");
      
      if (emailParam) {
        setEmail(emailParam);
      }
      if (stepParam === "verify") {
        setStep("verify");
      }
    }
  }, []);

  // Handle Resend OTP Countdown
  useEffect(() => {
    let timer;
    if (step === "verify" && resendTimer > 0) {
      timer = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, resendTimer]);

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Signup failed");
      }

      if (data.status === "PENDING_VERIFICATION") {
        setStep("verify");
        setResendTimer(60);
        setCanResend(false);
      } else {
        // Fallback standard redirect
        router.push("/dashboard");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP code.");
      return;
    }

    setLoading(true);
    setError("");
    setResendSuccess("");

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: otp }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Verification failed");
      }

      setVerified(true);
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }
      
      // Navigate to dashboard after brief animated delay
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend) return;
    setLoading(true);
    setError("");
    setResendSuccess("");

    try {
      const res = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to resend code");
      }

      setResendSuccess("A fresh verification code has been dispatched!");
      setResendTimer(60);
      setCanResend(false);
      setOtp("");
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

      <Card className="w-full max-w-[400px] z-10 border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.6)] bg-gray-950/80 backdrop-blur-xl">
        <CardContent className="p-8">
          
          {/* SUCCESS SCREEN */}
          {verified ? (
            <div className="text-center py-8 space-y-4 animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto animate-bounce">
                <CheckCircle2 className="w-8 h-8 text-indigo-400" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white tracking-tight">Account Verified</h3>
                <p className="text-xs text-gray-500 max-w-[240px] mx-auto leading-relaxed">
                  Welcome to SecGuard. Your security credentials have been established. Redirecting...
                </p>
              </div>
            </div>
          ) : step === "verify" ? (
            /* OTP VERIFICATION STEP */
            <div className="animate-fade-in">
              {/* Back Button */}
              <button 
                type="button"
                onClick={() => {
                  setStep("signup");
                  setError("");
                  setResendSuccess("");
                }}
                className="text-gray-400 hover:text-white flex items-center text-xs font-semibold mb-6 transition-colors active:scale-[0.98]"
              >
                <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
                Back to Sign Up
              </button>

              {/* Brand Header */}
              <div className="flex flex-col items-center mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg border border-indigo-400/20 mb-3">
                  <KeyRound className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-bold tracking-tight text-white select-none">
                  Verify Your Email
                </h1>
                <p className="text-gray-500 text-xs text-center mt-1.5 max-w-[280px] leading-relaxed">
                  We've sent a 6-digit verification code to <strong className="text-gray-300 font-medium">{email}</strong>.
                </p>
              </div>

              {/* Banners */}
              {error && (
                <div className="bg-red-500/[0.02] border border-red-500/20 text-red-400 px-4 py-3 rounded-lg mb-5 text-xs transition-all flex items-center">
                  <span>{error}</span>
                </div>
              )}

              {resendSuccess && (
                <div className="bg-emerald-500/[0.02] border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-lg mb-5 text-xs transition-all flex items-center">
                  <span>{resendSuccess}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleVerifyOtp} className="space-y-6">
                <div className="space-y-2">
                  <Input
                    label="Verification Code"
                    type="text"
                    placeholder="••••••"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    className="text-center tracking-[0.5em] text-lg font-bold font-mono"
                  />
                  <span className="text-[10px] text-gray-500 text-center block leading-relaxed mt-1">
                    Tip: View the backend terminal console or use <strong>123456</strong> in dev
                  </span>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center items-center"
                >
                  {loading && !resendSuccess ? (
                    <RotateCw className="w-3.5 h-3.5 animate-spin mr-2" />
                  ) : null}
                  <span>{loading && !resendSuccess ? "Confirming..." : "Verify Code"}</span>
                </Button>
              </form>

              {/* Resend Logic */}
              <div className="mt-6 text-center text-xs">
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={loading}
                    className="text-indigo-400 font-semibold hover:underline cursor-pointer transition-colors active:scale-[0.98] disabled:opacity-50"
                  >
                    Resend Verification Code
                  </button>
                ) : (
                  <p className="text-gray-500">
                    Resend code in <strong className="text-gray-400 font-mono font-bold">{resendTimer}s</strong>
                  </p>
                )}
              </div>
            </div>
          ) : (
            /* REGISTRATION STEP */
            <div className="animate-fade-in">
              {/* Logo Brand Header */}
              <div className="flex flex-col items-center mb-8">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg border border-indigo-400/20 mb-3">
                  <ShieldCheck className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-xl font-bold tracking-tight text-white select-none">
                  Create an Account
                </h1>
                <p className="text-gray-500 text-xs mt-1">Get started with SecGuard security</p>
              </div>

              {error && (
                <div className="bg-red-500/[0.02] border border-red-500/20 text-red-400 px-4 py-3 rounded-lg mb-6 text-xs transition-all flex items-center">
                  <span>{error}</span>
                </div>
              )}

              {/* Social signup buttons */}
              <div className="space-y-2 mb-5">
                <button 
                  type="button"
                  className="w-full h-10 bg-white/[0.02] border border-white/[0.06] text-gray-300 hover:bg-white/[0.06] rounded-lg flex items-center justify-center text-xs font-medium space-x-2 transition-all active:scale-[0.98]"
                >
                  <span className="w-3.5 h-3.5 bg-red-500/10 text-red-400 rounded-sm flex items-center justify-center text-[9px] font-bold border border-red-500/20">M</span>
                  <span>Sign up with Microsoft</span>
                </button>
                <button 
                  type="button"
                  className="w-full h-10 bg-white/[0.02] border border-white/[0.06] text-gray-300 hover:bg-white/[0.06] rounded-lg flex items-center justify-center text-xs font-medium space-x-2 transition-all active:scale-[0.98]"
                >
                  <span className="w-3.5 h-3.5 bg-blue-500/10 text-blue-400 rounded-sm flex items-center justify-center text-[9px] font-bold border border-blue-500/20">G</span>
                  <span>Sign up with Google</span>
                </button>
              </div>

              <div className="relative flex py-3 items-center mb-4">
                <div className="flex-grow border-t border-white/[0.04]"></div>
                <span className="flex-shrink mx-4 text-[10px] text-gray-500 uppercase tracking-widest font-semibold">or</span>
                <div className="flex-grow border-t border-white/[0.04]"></div>
              </div>

              <form onSubmit={handleSignup} className="space-y-5">
                <Input
                  label="Full Name"
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                
                <Input
                  label="Email Address"
                  type="email"
                  required
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                
                <Input
                  label="Password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2"
                >
                  {loading ? "Creating account..." : "Continue"}
                </Button>
              </form>

              <p className="mt-6 text-center text-xs text-gray-500">
                Already have an account?{" "}
                <Link href="/login" className="text-indigo-400 font-medium hover:underline">
                  Login
                </Link>
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
