"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Lock, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg(null);

    if (!isSupabaseConfigured()) {
      setErrorMsg("Supabase credentials are not configured.");
      return;
    }

    if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
      setErrorMsg(
        "Password must be at least 8 characters and include both letters and numbers."
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setDone(true);
      toast.success("Password updated successfully!");
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 1200);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to update password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center notebook-bg p-4">
      <div className="w-full max-w-md rounded-3xl p-6 sm:p-8 paper-sheet space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-sage)] text-white">
            <BookOpen className="h-4.5 w-4.5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-[var(--ink-primary)]">
              Set a New Password
            </h1>
            <p className="text-xs text-[var(--ink-muted)]">
              JobFitTracker Account Security
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-[var(--accent-terracotta)]/30 bg-[var(--accent-terracotta-soft)] p-3 text-xs text-[var(--accent-terracotta)]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {done ? (
          <div className="flex items-start gap-2 rounded-xl border border-[var(--accent-sage)]/30 bg-[var(--accent-sage-soft)] p-4 text-xs text-[var(--accent-sage)]">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>Password updated! Redirecting you to your dashboard...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                New Password
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 chars (letters & numbers)"
                  className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] py-2.5 pl-9 pr-9 text-xs text-[var(--ink-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
                >
                  {showPassword ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                Confirm New Password
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] py-2.5 pl-9 pr-3 text-xs text-[var(--ink-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-sage)] py-2.5 text-xs font-semibold text-white hover:brightness-105 disabled:opacity-60"
            >
              <span>{loading ? "Updating..." : "Update Password"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        )}

        <div className="text-center text-xs">
          <Link href="/" className="text-[var(--ink-muted)] hover:underline">
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
