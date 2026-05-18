"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
        </CardContent>
      </Card>
    </div>
  );
}
