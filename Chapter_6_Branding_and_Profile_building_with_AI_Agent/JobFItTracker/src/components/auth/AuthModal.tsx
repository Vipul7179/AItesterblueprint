"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type AuthModalMode = "signin" | "signup" | "forgot";

interface AuthModalProps {
  open: boolean;
  mode: AuthModalMode;
  onModeChange: (mode: AuthModalMode) => void;
  onClose: () => void;
}

export function AuthModal({
  open,
  mode,
  onModeChange,
  onClose,
}: AuthModalProps) {
  const router = useRouter();

  // Preserve shared context across mode switches
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const oauthErr = params.get("oauth_error");
    if (oauthErr) {
      setErrorMsg(
        oauthErr.toLowerCase().includes("access_denied")
          ? "Google sign-in was cancelled. You can try again or sign in with email."
          : oauthErr
      );
      params.delete("oauth_error");
      const cleanSearch = params.toString();
      const nextUrl = `${window.location.pathname}${
        cleanSearch ? `?${cleanSearch}` : ""
      }`;
      window.history.replaceState(null, "", nextUrl);
    }
  }, [open]);

  const busy = loading || oauthLoading;

  const resetMessages = () => {
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const switchMode = (next: AuthModalMode) => {
    resetMessages();
    onModeChange(next);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    resetMessages();

    if (!isSupabaseConfigured()) {
      setErrorMsg(
        "Supabase credentials are not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local."
      );
      return;
    }

    if (!email.trim() || !password) {
      setErrorMsg("Please enter both your email address and password.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        if (error.message.toLowerCase().includes("email not confirmed")) {
          setErrorMsg(
            "Please verify your email address before signing in. Check your inbox for the confirmation link."
          );
        } else {
          setErrorMsg(error.message);
        }
        return;
      }

      let destination = "/dashboard";
      if (data.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("onboarding_completed")
          .eq("id", data.user.id)
          .maybeSingle();

        if (profile && profile.onboarding_completed === false) {
          destination = "/onboarding";
        }
      }

      toast.success("Welcome back to JobFitTracker!");
      onClose();
      router.refresh();
      window.location.assign(destination);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unable to sign in right now."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    resetMessages();

    if (!isSupabaseConfigured()) {
      setErrorMsg(
        "Supabase credentials are not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local."
      );
      return;
    }

    if (!fullName.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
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
    if (!acceptTerms) {
      setErrorMsg("Please accept the Terms of Service and Privacy Policy.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
          emailRedirectTo: `${origin}/auth/callback?next=/onboarding`,
        },
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      // Supabase returns identities: [] when an email already exists with obfuscated response
      if (data.user && data.user.identities && data.user.identities.length === 0) {
        setErrorMsg(
          "An account with this email already exists. Please sign in instead."
        );
        return;
      }

      if (data.session) {
        toast.success("Account created! Let's personalize your notebook.");
        onClose();
        router.refresh();
        window.location.assign("/onboarding");
      } else {
        setInfoMsg(
          "Account created! We sent a verification link to your email. Please confirm your email to continue to onboarding."
        );
        toast.success("Verification email sent!");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to create account."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    resetMessages();

    if (!isSupabaseConfigured()) {
      setErrorMsg("Supabase credentials are not configured.");
      return;
    }

    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter the email address associated with your account.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${origin}/auth/callback?next=/auth/reset-password`,
        }
      );

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      setInfoMsg(
        "Password reset link sent! Please check your email inbox and follow the instructions."
      );
      toast.success("Password reset email sent");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unable to send reset email."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    if (busy) return;
    resetMessages();

    if (!isSupabaseConfigured()) {
      setErrorMsg(
        "Supabase credentials are not configured. Please check your environment configuration."
      );
      return;
    }

    setOauthLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        setErrorMsg(error.message || "Unable to start Google sign-in.");
        setOauthLoading(false);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Google authentication failed. Please try again."
      );
      setOauthLoading(false);
    }
  };

  const renderGoogleAuthSection = () => (
    <div className="space-y-3 pt-1">
      <div className="relative flex items-center">
        <div className="flex-grow border-t border-[var(--paper-border)]" />
        <span className="mx-3 shrink-0 text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
          OR
        </span>
        <div className="flex-grow border-t border-[var(--paper-border)]" />
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={handleGoogleAuth}
        className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)] shadow-2xs transition hover:bg-[var(--paper-surface-muted)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {oauthLoading ? (
          <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-sage)]" />
        ) : (
          <svg
            className="h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
        )}
        <span>
          {oauthLoading ? "Connecting to Google..." : "Continue with Google"}
        </span>
      </button>
    </div>
  );

  const title =
    mode === "signin"
      ? "Sign In to JobFitTracker"
      : mode === "signup"
      ? "Create Your Career Notebook"
      : "Reset Your Password";

  const subtitle =
    mode === "signin"
      ? "Pick up right where you left off."
      : mode === "signup"
      ? "Organize every application, interview, and follow-up in one place."
      : "Enter your email and we will send you a secure reset link.";

  const inputClass =
    "w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] py-2.5 pl-9 pr-3 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-sage)] focus:outline-none";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <div className="flex justify-center pb-1">
          <BrandLogo size={34} subtitle="your career journal" />
        </div>
        {errorMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-[var(--accent-terracotta)]/30 bg-[var(--accent-terracotta-soft)] p-3 text-xs text-[var(--accent-terracotta)]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-[var(--accent-sage)]/30 bg-[var(--accent-sage-soft)] p-3 text-xs text-[var(--accent-sage)]">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}

        {mode === "signin" && (
          <form onSubmit={handleSignIn} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                Email Address
              </label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => switchMode("forgot")}
                  className="text-[11px] font-medium text-[var(--accent-sage)] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`${inputClass} pr-9`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  {showPassword ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-sage)] py-2.5 text-xs font-semibold text-white shadow-sm hover:brightness-105 disabled:opacity-60"
            >
              <span>{loading ? "Signing in..." : "Sign In"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            {renderGoogleAuthSection()}

            <p className="pt-2 text-center text-xs text-[var(--ink-secondary)]">
              New to JobFitTracker?{" "}
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className="font-semibold text-[var(--accent-sage)] hover:underline"
              >
                Create an account
              </button>
            </p>
          </form>
        )}

        {mode === "signup" && (
          <form onSubmit={handleSignUp} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                Full Name
              </label>
              <div className="relative mt-1">
                <User className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Mercer"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                Email Address
              </label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                Password
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 chars (letters & numbers)"
                  className={`${inputClass} pr-9`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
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
                Confirm Password
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className={inputClass}
                />
              </div>
            </div>

            <label className="flex items-start gap-2 pt-1 text-[11px] text-[var(--ink-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-0.5 rounded border-[var(--paper-border-strong)]"
              />
              <span>
                I agree to the{" "}
                <Link
                  href="/terms"
                  onClick={onClose}
                  className="font-medium text-[var(--accent-sage)] underline"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  onClick={onClose}
                  className="font-medium text-[var(--accent-sage)] underline"
                >
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-sage)] py-2.5 text-xs font-semibold text-white shadow-sm hover:brightness-105 disabled:opacity-60"
            >
              <span>{loading ? "Creating Account..." : "Create Account"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            {renderGoogleAuthSection()}

            <p className="pt-1 text-center text-xs text-[var(--ink-secondary)]">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => switchMode("signin")}
                className="font-semibold text-[var(--accent-sage)] hover:underline"
              >
                Sign In
              </button>
            </p>
          </form>
        )}

        {mode === "forgot" && (
          <form onSubmit={handleForgotPassword} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                Email Address
              </label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-sage)] py-2.5 text-xs font-semibold text-white shadow-sm hover:brightness-105 disabled:opacity-60"
            >
              <span>{loading ? "Sending..." : "Send Reset Link"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <p className="pt-1 text-center text-xs text-[var(--ink-secondary)]">
              Remembered your password?{" "}
              <button
                type="button"
                onClick={() => switchMode("signin")}
                className="font-semibold text-[var(--accent-sage)] hover:underline"
              >
                Back to Sign In
              </button>
            </p>
          </form>
        )}
      </div>
    </Modal>
  );
}
