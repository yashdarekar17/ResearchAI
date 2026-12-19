"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, Loader2 } from "lucide-react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      router.push("/");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Authentication failed. Please try again.");
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-sm rounded-3xl border border-[#E5E5E5] bg-white p-8">
        <div className="flex items-center justify-center gap-2.5 mb-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0D0D0D] text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-base font-semibold tracking-[-0.02em] text-[#0D0D0D]">
            ResearchAI
          </span>
        </div>

        <div className="flex rounded-full bg-[#F7F7F8] p-1 mb-6">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`flex-1 rounded-full py-2 text-xs font-medium transition-colors ${
              mode === "login"
                ? "bg-white text-[#0D0D0D] shadow-2xs"
                : "text-[#6E6E80] hover:text-[#0D0D0D]"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`flex-1 rounded-full py-2 text-xs font-medium transition-colors ${
              mode === "register"
                ? "bg-white text-[#0D0D0D] shadow-2xs"
                : "text-[#6E6E80] hover:text-[#0D0D0D]"
            }`}
          >
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-medium text-[#5D5D67] mb-1">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#0D0D0D] focus:border-[#0D0D0D] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#5D5D67] mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#0D0D0D] focus:border-[#0D0D0D] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5D5D67] mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#0D0D0D] focus:border-[#0D0D0D] focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0D0D0D] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2A2A2A] disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "login" ? "Continue" : "Create account"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs text-[#6E6E80] hover:text-[#0D0D0D]">
            Back to Overview
          </Link>
        </div>
      </div>
    </div>
  );
}
