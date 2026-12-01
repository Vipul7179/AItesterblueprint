"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  BookOpen,
  ArrowRight,
  Kanban,
  BarChart3,
  FileText,
  BellRing,
  ShieldCheck,
  CalendarDays,
  CheckCircle2,
  Lock,
  Mail,
  Linkedin,
  Globe,
  UserCheck,
  Briefcase,
  Award,
} from "lucide-react";
import { AuthModal, type AuthModalMode } from "@/components/auth/AuthModal";
import { AntMascot } from "@/components/assistant/AntMascot";

const MINI_KANBAN_STAGES = [
  {
    name: "Applied",
    dot: "bg-[var(--accent-blue)]",
    cards: [
      { company: "Google", role: "Frontend Developer" },
      { company: "Microsoft", role: "QA Engineer" },
    ],
  },
  {
    name: "Interview",
    dot: "bg-[var(--accent-sage)]",
    cards: [
      { company: "Amazon", role: "QA Automation Lead" },
      { company: "Linear Labs", role: "Product Engineer" },
    ],
  },
  {
    name: "Offer",
    dot: "bg-emerald-600",
    cards: [{ company: "Raycast", role: "Design Engineer" }],
  },
];

export function LandingPage({
  initialAuthMode,
}: {
  initialAuthMode?: AuthModalMode | null;
}) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const redirectedRef = useRef(false);
  const [authOpen, setAuthOpen] = useState(Boolean(initialAuthMode));
  const [authMode, setAuthMode] = useState<AuthModalMode>(
    initialAuthMode || "signin"
  );
  const [activePreviewStage, setActivePreviewStage] = useState(0);

  useEffect(() => {
    if (initialAuthMode) {
      setAuthMode(initialAuthMode);
      setAuthOpen(true);
    }
  }, [initialAuthMode]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event: AuthChangeEvent, session: Session | null) => {
        if (event === "SIGNED_IN" && session && !redirectedRef.current) {
          redirectedRef.current = true;
          router.replace("/dashboard");
          router.refresh();
        }
      }
    );
    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  // Subtle animated highlight cycle for miniature Kanban preview
  useEffect(() => {
    if (prefersReduced) return;
    const timer = setInterval(() => {
      setActivePreviewStage((s) => (s + 1) % MINI_KANBAN_STAGES.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [prefersReduced]);

  const openAuth = (mode: AuthModalMode) => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const handleContinueAsGuest = () => {
    if (typeof document !== "undefined") {
      document.cookie =
        "jobfit_guest=1; path=/; max-age=31536000; SameSite=Lax";
    }
    if (typeof window !== "undefined") {
      window.localStorage.setItem("jobfittracker_guest_mode", "1");
    }
    window.location.assign("/dashboard");
  };

  return (
    <div className="min-h-screen notebook-bg text-[var(--ink-primary)] overflow-x-hidden">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--paper-border)] bg-[var(--paper-surface)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-sage)] text-white shadow-sm">
              <BookOpen className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight">
                JobFitTracker
              </div>
              <div className="text-[11px] font-medium text-[var(--accent-brown)] leading-none">
                your career journal
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[var(--ink-secondary)]">
            <a href="#features" className="hover:text-[var(--ink-primary)]">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[var(--ink-primary)]">
              How It Works
            </a>
            <a href="#kanban" className="hover:text-[var(--ink-primary)]">
              Kanban Board
            </a>
            <a href="#security" className="hover:text-[var(--ink-primary)]">
              Privacy &amp; Security
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => openAuth("signin")}
              className="rounded-xl px-3.5 py-2 text-xs font-semibold text-[var(--ink-secondary)] transition hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)] active:scale-[0.98]"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => openAuth("signup")}
              className="rounded-xl bg-[var(--accent-sage)] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* 1. Hero Section with 3D Ant Mascot & Floating Miniature Dashboard */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 sm:pt-14">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_auto_0.95fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--paper-border)] bg-[var(--paper-surface)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] shadow-sm">
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
              <span>Personal Career Journal</span>
            </div>

            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-[36px] leading-[1.16]">
              Your Job Search. Organized. Your Next Opportunity.{" "}
              <span className="text-[var(--accent-sage)]">Closer.</span>
            </h1>

            <p className="mt-3.5 max-w-lg text-[15px] leading-relaxed text-[var(--ink-secondary)]">
              Stop losing track of applications, recruiter conversations, and
              interview schedules. Manage your entire job search in one calm,
              paper-inspired workspace.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openAuth("signup")}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-sage)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
              >
                <span>Get Started — It&apos;s Free</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleContinueAsGuest}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] px-5 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition hover:bg-[var(--paper-surface-muted)] active:scale-[0.98]"
              >
                <span>Continue as Guest — No Sign Up Required</span>
              </button>
            </div>
          </motion.div>

          {/* Center 3D Clay Ant Mascot */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="flex flex-col items-center justify-center"
          >
            <div className="relative flex flex-col items-center">
              <AntMascot expression="greeting" size={168} />
              <span className="mt-1 rounded-lg border border-[var(--paper-border)] bg-[var(--paper-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] shadow-sm">
                Meet your Career Buddy
              </span>
            </div>
          </motion.div>

          {/* Right: 3D Tilted Floating Miniature Career Dashboard */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14 }}
            className="rounded-2xl p-5 paper-sheet paper-3d-tilt"
          >
            <div className="flex items-center justify-between border-b border-[var(--paper-border)] pb-3">
              <div>
                <div className="text-xs font-medium text-[var(--accent-brown)]">
                  Sample Workspace
                </div>
                <div className="text-sm font-semibold">Your Career Progress</div>
              </div>
              <span className="rounded-md bg-[var(--accent-sage-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-sage)]">
                On Track
              </span>
            </div>

            <div className="mt-3.5 grid grid-cols-3 gap-2.5 text-center">
              {[
                { label: "Applications", val: "12" },
                { label: "Interviews", val: "4" },
                { label: "Offers", val: "2" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-2.5"
                >
                  <div className="font-mono-num text-xl font-semibold text-[var(--ink-primary)]">
                    {stat.val}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3.5 space-y-2">
              {[
                {
                  company: "Linear Labs",
                  role: "Senior Product Engineer",
                  stage: "Interview",
                  note: "Round 2 tomorrow • 2:00 PM",
                  badge: "bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]",
                },
                {
                  company: "Northstar Cloud",
                  role: "QA Automation Lead",
                  stage: "Follow-up",
                  note: "Follow up with recruiter",
                  badge: "bg-[var(--accent-brown-soft)] text-[var(--accent-brown)]",
                },
                {
                  company: "Raycast",
                  role: "Design Engineer",
                  stage: "Offer",
                  note: "Written offer received",
                  badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
                },
              ].map((item) => (
                <div
                  key={item.company}
                  className="flex items-center justify-between rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)] p-2.5 transition hover:border-[var(--accent-sage)]/50"
                >
                  <div className="min-w-0 pr-2">
                    <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                      {item.company} — {item.role}
                    </div>
                    <div className="truncate text-[11px] text-[var(--ink-muted)]">
                      {item.note}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${item.badge}`}
                  >
                    {item.stage}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Try Without Signing Up + Guest Mode vs Free Account Comparison */}
      <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
        <div className="rounded-2xl p-6 sm:p-8 paper-sheet">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div>
              <h2 className="text-xl font-semibold text-[var(--ink-primary)] sm:text-2xl">
                Try JobFitTracker Without Signing Up
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Start organizing your job applications immediately. No account
                required. Your progress is saved locally on your device.
              </p>
              <button
                type="button"
                onClick={handleContinueAsGuest}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
              >
                <span>Continue as Guest</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-4">
                <div className="text-xs font-semibold text-[var(--ink-primary)]">
                  Guest Mode
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--ink-secondary)]">
                  <li>• No registration required.</li>
                  <li>• Track applications on this device.</li>
                  <li>• Local data storage.</li>
                  <li>• No automatic cross-device sync.</li>
                </ul>
              </div>

              <div className="rounded-xl border border-[var(--accent-sage)]/35 bg-[var(--accent-sage-soft)]/50 p-4">
                <div className="text-xs font-semibold text-[var(--accent-sage)]">
                  Free Account
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--ink-primary)]">
                  <li>• Secure account-based storage.</li>
                  <li>• Access your data across devices.</li>
                  <li>• Cloud synchronization.</li>
                  <li>• Secure resume storage.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Product Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-brown)]">
            Powerful Features
          </div>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl">
            Everything you need to run a disciplined job search
          </h2>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Kanban,
              title: "Visual Kanban Pipeline",
              desc: "Move applications across Wishlist, Applied, Follow-up, Interview, Offer, and Rejected with drag-and-drop.",
              tone: "bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]",
            },
            {
              icon: CheckCircle2,
              title: "Keyword Job Fit Analyzer",
              desc: "Compare job descriptions against your skills profile to spot matching skills and gaps transparently.",
              tone: "bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]",
            },
            {
              icon: BellRing,
              title: "Recruiter Follow-ups",
              desc: "Never miss a check-in with overdue alerts, follow-up notes, and completion tracking.",
              tone: "bg-[var(--accent-brown-soft)] text-[var(--accent-brown)]",
            },
            {
              icon: CalendarDays,
              title: "Interview Calendar",
              desc: "Track interview rounds, meeting links, interviewers, and preparation notes in one calendar view.",
              tone: "bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]",
            },
            {
              icon: FileText,
              title: "Private Resume Library",
              desc: "Store PDF and DOCX resume versions privately and track which version earns the most interviews.",
              tone: "bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]",
            },
            {
              icon: BarChart3,
              title: "Career Funnel Analytics",
              desc: "Measure conversion from submission to interview and offer with responsive charts.",
              tone: "bg-[var(--accent-brown-soft)] text-[var(--accent-brown)]",
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-xl p-5 paper-sheet paper-card-hover"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--paper-border)] shadow-sm ${feat.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3.5 text-base font-semibold">{feat.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. How It Works (Interactive 3-Step Journey) */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl p-6 sm:p-8 paper-sheet">
          <div className="text-center">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-sage)]">
              How JobFitTracker Works
            </div>
            <h2 className="mt-1 text-xl font-semibold sm:text-2xl">
              Three simple steps from application to offer
            </h2>
          </div>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {[
              {
                step: "1",
                icon: UserCheck,
                title: "Create Your Profile",
                desc: "Add your target career title, core skills, and preferred locations during quick setup.",
              },
              {
                step: "2",
                icon: Briefcase,
                title: "Track Your Applications",
                desc: "Save jobs, update stages on the Kanban board, and log recruiter follow-ups.",
              },
              {
                step: "3",
                icon: Award,
                title: "Get Hired",
                desc: "Stay ahead of interviews, review funnel analytics, and close your next offer.",
              },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.step}
                  className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-5 paper-card-hover"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-sage)] text-xs font-semibold text-white">
                      {s.step}
                    </span>
                    <Icon className="h-5 w-5 text-[var(--accent-brown)]" />
                  </div>
                  <h3 className="mt-3 text-base font-semibold">{s.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {s.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Animated Miniature Kanban Board Preview */}
      <section id="kanban" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
          <div className="rounded-2xl p-5 paper-sheet">
            <div className="mb-3 flex items-center justify-between border-b border-[var(--paper-border)] pb-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-sage)] px-3 py-1 text-xs font-semibold text-white">
                <Kanban className="h-3.5 w-3.5" />
                <span>Job Board Preview</span>
              </span>
              <span className="text-[11px] text-[var(--ink-muted)]">
                Interactive 6-stage pipeline
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {MINI_KANBAN_STAGES.map((col, idx) => {
                const isHighlighted = idx === activePreviewStage;
                return (
                  <div
                    key={col.name}
                    className={`rounded-xl border p-3 transition-all duration-300 ${
                      isHighlighted
                        ? "border-[var(--accent-sage)] bg-[var(--accent-sage-soft)]/35 shadow-sm"
                        : "border-[var(--paper-border)] bg-[var(--paper-bg)]/70"
                    }`}
                  >
                    <div className="flex items-center justify-between pb-2 text-xs font-semibold">
                      <span className="flex items-center gap-1.5">
                        <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                        {col.name}
                      </span>
                      <span className="font-mono-num text-[11px] text-[var(--ink-muted)]">
                        {col.cards.length}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {col.cards.map((c) => (
                        <div
                          key={c.company}
                          className="rounded-lg border border-[var(--paper-border)] bg-[var(--paper-surface)] p-2.5 text-xs shadow-xs"
                        >
                          <div className="font-semibold text-[var(--ink-primary)]">
                            {c.role}
                          </div>
                          <div className="text-[11px] text-[var(--ink-muted)]">
                            {c.company}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-semibold text-[var(--accent-brown)]">
              Stage-by-stage clarity
            </div>
            <h2 className="text-xl font-semibold sm:text-2xl">
              Smart Kanban Board
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
              Drag, drop, and organize your job applications without spreadsheet
              clutter. Every stage change updates immediately and persists to
              your private cloud workspace.
            </p>
            <button
              type="button"
              onClick={() => openAuth("signup")}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-sage)] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
            >
              <span>Try It Now</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 5. Privacy, Security & Final CTA with Ant Mascot */}
      <section id="security" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-[var(--accent-sage)]/25 bg-[var(--accent-sage-soft)]/55 p-6 sm:p-8 paper-sheet">
          <div className="grid gap-6 lg:grid-cols-[1.1fr_auto_1fr] lg:items-center">
            <div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[var(--accent-sage)]" />
                <h2 className="text-lg font-semibold sm:text-xl">
                  Your Privacy. Our Priority.
                </h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                PostgreSQL Row Level Security (RLS) isolates every job,
                interview, and note to your authenticated account, while resume
                files stay inside a private storage bucket accessed via signed
                URLs.
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-[var(--ink-primary)]">
                <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--paper-border)] bg-[var(--paper-surface)] px-2.5 py-1">
                  <Lock className="h-3 w-3 text-[var(--accent-sage)]" />
                  Row Level Security
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--paper-border)] bg-[var(--paper-surface)] px-2.5 py-1">
                  <Lock className="h-3 w-3 text-[var(--accent-sage)]" />
                  Private Resume Storage
                </span>
              </div>
            </div>

            <div className="flex justify-center">
              <AntMascot expression="encouragement" withShield size={120} />
            </div>

            <div className="lg:text-right space-y-3">
              <h3 className="text-lg font-semibold">
                Ready to organize your career journey?
              </h3>
              <p className="text-xs text-[var(--ink-secondary)]">
                Create your free JobFitTracker journal in under a minute.
              </p>
              <div className="flex flex-wrap gap-2.5 lg:justify-end">
                <button
                  type="button"
                  onClick={() => openAuth("signup")}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-sage)] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
                >
                  <span>Get Started – It&apos;s Free</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openAuth("signin")}
                  className="rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] px-4 py-2.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-surface-muted)]"
                >
                  Sign In
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--paper-border)] bg-[var(--paper-surface)]/85">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-7 text-xs text-[var(--ink-muted)] sm:flex-row sm:px-6">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <BookOpen className="h-4 w-4 text-[var(--accent-sage)]" />
            <span className="font-semibold text-[var(--ink-primary)]">
              JobFitTracker
            </span>
            <span>• Your Career Journal</span>
            <span className="text-[var(--paper-border-strong)]">|</span>
            <span>Built by Vipul</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/privacy" className="hover:text-[var(--ink-primary)]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[var(--ink-primary)]">
              Terms of Service
            </Link>
            <div className="flex items-center gap-3 border-l border-[var(--paper-border)] pl-4">
              <a
                href="mailto:vipulsingh.prof@gmail.com"
                aria-label="Email Vipul"
                title="vipulsingh.prof@gmail.com"
                className="text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href="https://www.linkedin.com/in/vipul-singh-46792a1a4/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Vipul on LinkedIn"
                title="LinkedIn"
                className="text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href="https://vipulqa.netlify.app/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Vipul Portfolio Website"
                title="Portfolio"
                className="text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </footer>

      <AuthModal
        open={authOpen}
        mode={authMode}
        onModeChange={setAuthMode}
        onClose={() => setAuthOpen(false)}
      />
    </div>
  );
}
