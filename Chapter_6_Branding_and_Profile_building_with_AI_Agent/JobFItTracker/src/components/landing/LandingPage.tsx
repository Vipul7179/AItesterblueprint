"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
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
} from "lucide-react";
import { AuthModal, type AuthModalMode } from "@/components/auth/AuthModal";

export function LandingPage({
  initialAuthMode,
}: {
  initialAuthMode?: AuthModalMode | null;
}) {
  const [authOpen, setAuthOpen] = useState(Boolean(initialAuthMode));
  const [authMode, setAuthMode] = useState<AuthModalMode>(
    initialAuthMode || "signin"
  );

  useEffect(() => {
    if (initialAuthMode) {
      setAuthMode(initialAuthMode);
      setAuthOpen(true);
    }
  }, [initialAuthMode]);

  const openAuth = (mode: AuthModalMode) => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  return (
    <div className="min-h-screen notebook-bg text-[var(--ink-primary)]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--paper-border)] bg-[var(--paper-surface)]/85 backdrop-blur-md">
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
            <a href="#kanban" className="hover:text-[var(--ink-primary)]">
              Kanban Board
            </a>
            <a href="#analytics" className="hover:text-[var(--ink-primary)]">
              Analytics
            </a>
            <a href="#security" className="hover:text-[var(--ink-primary)]">
              Privacy & Security
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => openAuth("signin")}
              className="rounded-xl px-3.5 py-2 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)]"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => openAuth("signup")}
              className="rounded-xl bg-[var(--accent-sage)] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* 1. Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.95fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--paper-border)] bg-[var(--paper-surface)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] shadow-sm">
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
              <span>Your career journey, organized one opportunity at a time</span>
            </div>

            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-[32px] leading-[1.2]">
              Your Job Search. Organized. Your Next Opportunity. Closer.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--ink-secondary)]">
              Stop losing track of applications, recruiter conversations and
              interview schedules. Manage your entire job search in one
              beautifully organized workspace.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openAuth("signup")}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-sage)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
              >
                <span>Get Started – It&apos;s Free</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] px-5 py-3 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-surface-muted)]"
              >
                Explore Features
              </a>
            </div>
          </motion.div>

          {/* Fictional Demo Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="rounded-3xl p-5 sm:p-6 paper-sheet"
          >
            <div className="flex items-center justify-between border-b border-[var(--paper-border)] pb-3">
              <div>
                <div className="text-xs font-medium text-[var(--accent-brown)]">
                  Sample Workspace Preview
                </div>
                <div className="text-sm font-bold">Active Career Pipeline</div>
              </div>
              <span className="rounded-full bg-[var(--accent-sage-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-sage)]">
                Demo Data
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              {[
                { label: "Tracked", val: "14" },
                { label: "Interviews", val: "4" },
                { label: "Offers", val: "1" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-2.5"
                >
                  <div className="font-mono-num text-xl font-bold text-[var(--ink-primary)]">
                    {stat.val}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2.5">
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
                  note: "Follow up with Maya Lin",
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
                  className="flex items-center justify-between rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3"
                >
                  <div>
                    <div className="text-xs font-bold text-[var(--ink-primary)]">
                      {item.company} — {item.role}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">
                      {item.note}
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${item.badge}`}
                  >
                    {item.stage}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Product Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-brown)]">
            Built for focus & clarity
          </div>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl">
            Everything you need to run a disciplined job search
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Kanban,
              title: "Visual Kanban Pipeline",
              desc: "Move applications across Wishlist, Applied, Follow-up, Interview, Offer, and Rejected with drag-and-drop.",
            },
            {
              icon: CheckCircle2,
              title: "Keyword Job Fit Analyzer",
              desc: "Compare job descriptions against your skills profile to spot matching skills and gaps transparently.",
            },
            {
              icon: BellRing,
              title: "Recruiter Follow-ups",
              desc: "Never miss a check-in with overdue alerts, follow-up notes, and completion tracking.",
            },
            {
              icon: CalendarDays,
              title: "Interview Calendar",
              desc: "Track interview rounds, meeting links, interviewers, and preparation notes in one calendar view.",
            },
            {
              icon: FileText,
              title: "Private Resume Library",
              desc: "Store PDF and DOCX resume versions privately and track which version earns the most interviews.",
            },
            {
              icon: BarChart3,
              title: "Career Funnel Analytics",
              desc: "Measure conversion from submission to interview and offer with responsive charts.",
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="rounded-2xl p-5 paper-sheet">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-bold">{feat.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. How It Works */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl p-6 sm:p-10 paper-sheet">
          <h2 className="text-xl font-bold sm:text-2xl text-center">
            How JobFitTracker Works
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Set Up Your Career Profile",
                desc: "Create your account, add your target roles, skills, and preferred locations during quick onboarding.",
              },
              {
                step: "02",
                title: "Log & Organize Applications",
                desc: "Save roles, link the resume version you used, and drag cards across stages as you progress.",
              },
              {
                step: "03",
                title: "Stay Ahead of Every Interview",
                desc: "Use the follow-up queue, interview calendar, and conversion analytics to close your next offer.",
              },
            ].map((s) => (
              <div key={s.step} className="rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-5">
                <div className="font-mono-num text-xs font-bold text-[var(--accent-brown)]">
                  STEP {s.step}
                </div>
                <h3 className="mt-2 text-sm font-bold">{s.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4, 5, 6, 7. Feature Spotlights */}
      <section id="kanban" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl p-6 paper-sheet">
            <div className="text-xs font-semibold text-[var(--accent-brown)]">
              Stage-by-stage clarity
            </div>
            <h3 className="mt-1 text-base font-semibold">
              Kanban Job Tracking Preview
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
              Six dedicated columns keep your pipeline clean without spreadsheet
              clutter. Every card surfaces days since application, priority,
              salary range, and next follow-up date.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-[11px]">
              {["Wishlist (3)", "Applied (5)", "Interview (2)"].map((col) => (
                <div
                  key={col}
                  className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-2.5 font-semibold text-center text-[var(--ink-secondary)]"
                >
                  {col}
                </div>
              ))}
            </div>
          </div>

          <div id="analytics" className="rounded-2xl p-6 paper-sheet">
            <div className="text-xs font-semibold text-[var(--accent-brown)]">
              Data-backed insights
            </div>
            <h3 className="mt-1 text-base font-semibold">Smart Career Analytics</h3>
            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
              Track interview conversion rates, weekly submission cadence, and
              overall funnel progress calculated strictly from your real saved
              applications.
            </p>
            <div className="mt-4 flex items-center gap-4 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-3 text-xs">
              <CheckCircle2 className="h-5 w-5 text-[var(--accent-sage)] shrink-0" />
              <span>
                Real-time PostgreSQL persistence across all your devices.
              </span>
            </div>
          </div>

          <div className="rounded-2xl p-6 paper-sheet">
            <div className="text-xs font-semibold text-[var(--accent-brown)]">
              Version control for your CV
            </div>
            <h3 className="mt-1 text-base font-semibold">Resume Management</h3>
            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
              Upload PDF or DOCX files into your private storage bucket, link
              resumes to specific applications, and see which version leads to
              more interviews.
            </p>
          </div>

          <div className="rounded-2xl p-6 paper-sheet">
            <div className="text-xs font-semibold text-[var(--accent-brown)]">
              Zero missed check-ins
            </div>
            <h3 className="mt-1 text-base font-semibold">
              Follow-up & Interview Management
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
              Dedicated follow-up queues separate overdue reminders from upcoming
              check-ins, while your interview calendar keeps meeting links and
              prep notes one click away.
            </p>
          </div>
        </div>
      </section>

      {/* 8. Data Security & Privacy */}
      <section id="security" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl p-6 sm:p-10 paper-sheet">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">
                Data Security & Privacy by Design
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)] max-w-3xl">
                Your job search is personal. JobFitTracker enforces PostgreSQL
                Row Level Security (RLS) on every table so your applications,
                interviews, follow-ups, and notes are strictly isolated to your
                authenticated account. Uploaded resume files are stored in a
                private Supabase Storage bucket under user-scoped paths and
                accessed only via authenticated signed URLs.
              </p>
              <div className="mt-4 flex flex-wrap gap-3 text-xs text-[var(--ink-primary)]">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-1.5">
                  <Lock className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                  Row Level Security (auth.uid())
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-1.5">
                  <Lock className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                  Private Resume Bucket & Signed URLs
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-1.5">
                  <Lock className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                  HTTP Cookie Session Verification
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Final Signup CTA */}
      <section className="mx-auto max-w-4xl px-4 py-12 text-center sm:px-6">
        <div className="rounded-3xl p-8 sm:p-12 paper-sheet">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Ready to bring calm and structure to your job search?
          </h2>
          <p className="mt-3 text-sm text-[var(--ink-secondary)]">
            Create your free JobFitTracker workspace in under a minute.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => openAuth("signup")}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-sage)] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:brightness-105"
            >
              <span>Get Started – It&apos;s Free</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => openAuth("signin")}
              className="rounded-xl border border-[var(--paper-border-strong)] px-6 py-3 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-surface-muted)]"
            >
              Sign In
            </button>
          </div>
        </div>
      </section>

      {/* 10. Footer */}
      <footer className="border-t border-[var(--paper-border)] bg-[var(--paper-surface)]/80">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[var(--ink-muted)] sm:flex-row sm:px-6">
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
