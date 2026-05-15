"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Shield } from "lucide-react";
import { getBrowserFingerprint, getBrowserInfo, getDeviceType } from "@/utils/behaviorTracker";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

export default function LoginPage() {
  const router = useRouter();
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
          deviceType
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="absolute top-0 left-0 w-full h-1 bg-neon"></div>
        
        <CardContent className="p-8">
          <div className="flex flex-col items-center mb-8">
            <Shield className="w-12 h-12 text-neon mb-2" />
            <h1 className="text-2xl font-bold text-white tracking-widest">SEC<span className="neon-text">GUARD</span></h1>
            <p className="text-gray-400 text-sm mt-1">Secure Authentication Portal</p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <Input
              label="Email Address"
              type="email"
              required
              placeholder="admin@example.com"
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
              className="w-full"
            >
              {loading ? "Authenticating..." : "Login"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Don't have an account? <Link href="/signup" className="text-neon hover:underline">Sign up</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
