"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useReducedMotion } from "framer-motion";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  ArrowRight,
  Kanban,
  ShieldCheck,
  Calendar,
  CheckCircle2,
  Lock,
  Mail,
  Linkedin,
  Globe,
  Github,
  Menu,
  X,
  GripVertical,
  BellRing,
  CalendarCheck,
} from "lucide-react";
import { AuthModal, type AuthModalMode } from "@/components/auth/AuthModal";
import { RabbitMascot } from "@/components/assistant/RabbitMascot";
import { BrandLogo, BrandLogoMark } from "@/components/ui/BrandLogo";
import { StatusBadge, STATUS_STYLES } from "@/components/ui/Badge";
import { FeatureShowcase } from "@/components/landing/FeatureShowcase";
import { ScrollRevealCard } from "@/components/landing/ScrollRevealCard";
import { RabbitScrollGuide } from "@/components/landing/RabbitScrollGuide";

interface PreviewCard {
  company: string;
  role: string;
  date: string;
}

interface PreviewColumn {
  step: number;
  stage: "Wishlist" | "Applied" | "Follow-up" | "Interview" | "Offer" | "Rejected";
  cards: PreviewCard[];
}

const KANBAN_PREVIEW_COLUMNS: PreviewColumn[] = [
  {
    step: 1,
    stage: "Wishlist",
    cards: [
      { company: "Stripe", role: "Senior Frontend Engineer", date: "Dec 8" },
      { company: "Figma", role: "Product Engineer", date: "Dec 10" },
    ],
  },
  {
    step: 2,
    stage: "Applied",
    cards: [
      { company: "Google", role: "Frontend Developer", date: "Dec 3" },
      { company: "Microsoft", role: "QA Automation Engineer", date: "Dec 4" },
    ],
  },
  {
    step: 3,
    stage: "Follow-up",
    cards: [
      { company: "Northstar Cloud", role: "SDET Lead", date: "Follow-up Dec 6" },
      { company: "Notion", role: "Full-Stack Engineer", date: "Follow-up Dec 7" },
    ],
  },
  {
    step: 4,
    stage: "Interview",
    cards: [
      { company: "Linear Labs", role: "Senior Product Engineer", date: "Dec 5 • 2:00 PM" },
      { company: "Amazon", role: "QA Engineering Lead", date: "Dec 9 • 11:00 AM" },
    ],
  },
  {
    step: 5,
    stage: "Offer",
    cards: [{ company: "Raycast", role: "Design Engineer", date: "Offer Dec 2" }],
  },
  {
    step: 6,
    stage: "Rejected",
    cards: [{ company: "Vercel", role: "Solutions Architect", date: "Nov 28" }],
  },
];

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Kanban Board", href: "#kanban" },
  { label: "Privacy & Security", href: "#security" },
];

export function LandingPage({
  initialAuthMode,
}: {
  initialAuthMode?: AuthModalMode | null;
}) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const redirectedRef = useRef(false);
  const commandCardRef = useRef<HTMLDivElement>(null);
  const [authOpen, setAuthOpen] = useState(Boolean(initialAuthMode));
  const [authMode, setAuthMode] = useState<AuthModalMode>(
    initialAuthMode || "signin"
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const openAuth = (mode: AuthModalMode) => {
    setMobileMenuOpen(false);
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const handleContinueAsGuest = () => {
    setMobileMenuOpen(false);
    if (typeof document !== "undefined") {
      document.cookie =
        "jobfit_guest=1; path=/; max-age=31536000; SameSite=Lax";
    }
    if (typeof window !== "undefined") {
      window.localStorage.setItem("jobfittracker_guest_mode", "1");
    }
    window.location.assign("/dashboard");
  };

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || typeof window === "undefined" || window.innerWidth < 1024) {
      return;
    }
    const el = commandCardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const ry = (-7 + nx * 4).toFixed(2);
    const rx = (3 - ny * 3.5).toFixed(2);
    el.style.setProperty("--cc-ry", `${ry}deg`);
    el.style.setProperty("--cc-rx", `${rx}deg`);
  };

  const handleCardMouseLeave = () => {
    const el = commandCardRef.current;
    if (!el) return;
    el.style.setProperty("--cc-ry", "-7deg");
    el.style.setProperty("--cc-rx", "3deg");
  };

  return (
    <div className="min-h-screen notebook-bg text-[var(--ink-primary)] overflow-x-clip">
      {/* 1. Sticky Horizontal Navigation Header */}
      <header className="sticky top-0 z-50 border-b border-[var(--paper-border)] bg-[var(--paper-surface)]/95 shadow-xs backdrop-blur-md">
        <div className="mx-auto flex h-16 w-[94%] max-w-[1360px] items-center justify-between sm:w-[92%]">
          <Link href="/" className="flex shrink-0 items-center">
            <BrandLogo size={36} subtitle="your career journal" />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 lg:gap-9 text-[14px] lg:text-[15px] font-medium text-[var(--ink-secondary)]"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-[var(--ink-primary)]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={() => openAuth("signin")}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-[var(--ink-secondary)] transition hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)] active:scale-[0.98]"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => openAuth("signup")}
              className="rounded-xl bg-[var(--accent-sage)] px-4.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
            >
              Get Started
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)] text-[var(--ink-primary)] transition hover:bg-[var(--paper-surface-muted)] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Responsive Mobile Menu */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            className="border-t border-[var(--paper-border)] bg-[var(--paper-surface)] px-4 py-4 shadow-md md:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto flex w-full max-w-md flex-col gap-1"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--ink-secondary)] transition hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)]"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-[var(--paper-border)] pt-3">
                <button
                  type="button"
                  onClick={() => openAuth("signin")}
                  className="min-h-[44px] rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--paper-surface-muted)]"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => openAuth("signup")}
                  className="min-h-[44px] rounded-xl bg-[var(--accent-sage)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
                >
                  Get Started
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* 2. Two-Column Hero Section (on Ruled Paper Canvas) */}
      <section
        data-guide-section="hero"
        className="mx-auto w-[94%] max-w-[1360px] pt-8 pb-12 sm:w-[92%] sm:pt-14 sm:pb-16 lg:pt-20 lg:pb-24"
      >
        <div className="grid gap-10 lg:gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:items-center">
          {/* Left: Messaging & Primary Actions */}
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-brown)]">
              YOUR PERSONAL CAREER JOURNAL
            </div>

            <h1 className="mt-3 font-heading text-[28px] font-semibold tracking-tight text-[var(--ink-primary)] sm:text-4xl lg:text-[48px] xl:text-[52px] leading-[1.12]">
              Your Job Search, Finally Under Control.
            </h1>

            <p className="mt-4 sm:mt-5 max-w-xl text-[15px] sm:text-[17px] lg:text-[18px] leading-relaxed text-[var(--ink-secondary)]">
              Manage applications, organize recruiter conversations, prepare for
              interviews, and track your career progress — all in one calm,
              organized workspace.
            </p>

            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => openAuth("signup")}
                className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[var(--accent-sage)] px-6 py-3 text-[15px] font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
              >
                <span>Start Your Free Journal</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href="#features"
                className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] px-5 py-3 text-[15px] font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--paper-surface-muted)] active:scale-[0.98]"
              >
                <span>Explore Features</span>
              </a>
            </div>

            <p className="mt-4 text-xs sm:text-sm text-[var(--ink-secondary)]">
              New here?{" "}
              <button
                type="button"
                onClick={handleContinueAsGuest}
                className="font-semibold text-[var(--accent-sage)] underline-offset-4 hover:underline"
              >
                Try Guest Mode without creating an account.
              </button>
            </p>
          </div>

          {/* Right: Realistic Sample Dashboard Preview + Career Buddy */}
          <div className="hero-command-stage relative min-w-0">
            <div
              ref={commandCardRef}
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              className="hero-command-card rounded-2xl p-5 sm:p-6 paper-sheet"
            >
              {/* Preview Top Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-[var(--paper-border)] pb-3.5">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-brown)]">
                    Sample Workspace Preview
                  </div>
                  <div className="text-base font-semibold text-[var(--ink-primary)]">
                    Career Command Center
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md border border-[var(--paper-border)] bg-[var(--paper-bg)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink-muted)]">
                    Sample Data
                  </span>
                  <div className="hidden sm:flex items-center">
                    <RabbitMascot expression="greeting" size={52} interactive />
                  </div>
                </div>
              </div>

              {/* Application Statistics */}
              <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                {[
                  { label: "Applications", val: "12", tone: "text-[var(--ink-primary)]" },
                  { label: "Interviews", val: "4", tone: "text-[var(--accent-sage)]" },
                  { label: "Offers", val: "2", tone: "text-emerald-700 dark:text-emerald-400" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-2.5"
                  >
                    <div className={`font-mono-num text-xl sm:text-2xl font-bold ${stat.tone}`}>
                      {stat.val}
                    </div>
                    <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Pipeline Stage Summary Pills */}
              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {["Wishlist (2)", "Applied (4)", "Follow-up (2)", "Interview (2)", "Offer (2)"].map(
                  (pill) => (
                    <span
                      key={pill}
                      className="rounded-md border border-[var(--paper-border)] bg-[var(--paper-bg)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink-secondary)]"
                    >
                      {pill}
                    </span>
                  )
                )}
              </div>

              {/* Sample Job Application Cards */}
              <div className="mt-3.5 space-y-2">
                {[
                  {
                    company: "Linear Labs",
                    role: "Senior Product Engineer",
                    stage: "Interview",
                    note: "Round 2 • Dec 5 at 2:00 PM",
                  },
                  {
                    company: "Northstar Cloud",
                    role: "QA Automation Lead",
                    stage: "Follow-up",
                    note: "Follow up with recruiter • Due Tomorrow",
                  },
                  {
                    company: "Raycast",
                    role: "Design Engineer",
                    stage: "Offer",
                    note: "Written offer received",
                  },
                ].map((item) => (
                  <div
                    key={item.company}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)] p-2.5 transition hover:border-[var(--accent-sage)]/50"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                        {item.company} — {item.role}
                      </div>
                      <div className="truncate text-[11px] text-[var(--ink-muted)]">
                        {item.note}
                      </div>
                    </div>
                    <StatusBadge status={item.stage} className="shrink-0 text-[10px] px-2 py-0.5" />
                  </div>
                ))}
              </div>

              {/* Upcoming Interview & Follow-up Reminder Strip */}
              <div className="mt-3.5 grid gap-2 sm:grid-cols-2 border-t border-dashed border-[var(--paper-border)] pt-3 text-[11px]">
                <div className="flex items-center gap-2 rounded-lg bg-[var(--accent-sage-soft)]/50 px-2.5 py-1.5 text-[var(--accent-sage)]">
                  <CalendarCheck className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate font-medium">
                    Next Interview: Linear Labs
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-[var(--accent-brown-soft)]/60 px-2.5 py-1.5 text-[var(--accent-brown)]">
                  <BellRing className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate font-medium">
                    Follow-up: Northstar Cloud
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Product Showcase — 6-Stage Kanban Workflow (Plain Ivory Alternating Band) */}
      <section
        id="kanban"
        data-guide-section="kanban"
        className="paper-plain border-y border-[var(--paper-border)]/80 py-16 lg:py-20"
      >
        <div className="mx-auto w-[94%] max-w-[1360px] sm:w-[92%]">
        <div className="max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-brown)]">
            Six-Stage Career Pipeline
          </div>
          <h2 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-3xl lg:text-[34px] leading-[1.2]">
            Organize Your Job Search Visually
          </h2>
          <p className="mt-2.5 text-base sm:text-[17px] leading-relaxed text-[var(--ink-secondary)]">
            Move opportunities through your career pipeline and always know what
            needs your attention.
          </p>
        </div>

        <ScrollRevealCard>
        <div className="mt-6 rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-bg)]/85 p-3.5 sm:p-5 paper-sheet">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--paper-border)] pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-sage)] px-3 py-1 text-xs font-semibold text-white">
                <Kanban className="h-3.5 w-3.5" />
                <span>Job Board Preview</span>
              </span>
              <span className="text-xs font-medium text-[var(--ink-secondary)]">
                Sample data across all 6 stages
              </span>
            </div>
            <span className="text-xs text-[var(--ink-muted)]">
              Swipe or scroll horizontally →
            </span>
          </div>

          <div className="flex gap-3.5 overflow-x-auto overscroll-x-contain snap-x snap-mandatory touch-pan-x scroll-smooth pb-2">
            {KANBAN_PREVIEW_COLUMNS.map((column) => {
              const colStyle = STATUS_STYLES[column.stage];
              return (
                <div
                  key={column.stage}
                  className="snap-start flex w-[236px] sm:w-[248px] shrink-0 flex-col rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)]/80"
                >
                  <div className="flex items-center justify-between border-b border-[var(--paper-border)] px-3.5 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${colStyle.dot}`}
                      />
                      <span className="text-xs font-bold text-[var(--ink-primary)]">
                        {column.step}. {column.stage}
                      </span>
                    </div>
                    <span className="font-mono-num rounded-full border border-[var(--paper-border)] bg-[var(--paper-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
                      {column.cards.length}
                    </span>
                  </div>

                  <div className="space-y-2.5 p-2.5">
                    {column.cards.map((card) => {
                      const initials = card.company.slice(0, 2).toUpperCase();
                      return (
                        <div
                          key={`${column.stage}-${card.company}`}
                          className="group rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent-sage)]/55 hover:shadow-md"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--paper-border)] bg-[var(--paper-bg)] text-xs font-bold text-[var(--accent-brown)]">
                                {initials}
                              </div>
                              <div className="min-w-0">
                                <div className="truncate text-xs font-bold text-[var(--ink-primary)]">
                                  {card.company}
                                </div>
                                <div className="truncate text-[11px] font-medium text-[var(--ink-secondary)]">
                                  {card.role}
                                </div>
                              </div>
                            </div>
                            <GripVertical
                              aria-hidden="true"
                              className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]/60 group-hover:text-[var(--accent-sage)]"
                            />
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-[var(--paper-border)] pt-2.5 text-[10px]">
                            <StatusBadge
                              status={column.stage}
                              className="px-2 py-0.5 text-[10px]"
                            />
                            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--ink-muted)]">
                              <Calendar className="h-3 w-3 shrink-0" />
                              {card.date}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        </ScrollRevealCard>
        </div>
      </section>

      {/* 4 & 5. All 8 Major Platform Features + 3-Step Walkthrough */}
      <FeatureShowcase />

      {/* 6. Guest Mode vs. Free Account (on Ruled Paper Canvas) */}
      <section className="mx-auto w-[94%] max-w-[1360px] py-16 sm:w-[92%] lg:py-20">
        <div className="rounded-2xl p-6 sm:p-9 lg:p-10 paper-sheet">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-brown)]">
                Flexible Access
              </div>
              <h2 className="mt-1.5 font-heading text-2xl font-semibold text-[var(--ink-primary)] sm:text-3xl lg:text-[32px] leading-[1.2]">
                Try JobFitTracker Without Signing Up
              </h2>
              <p className="mt-3 text-base sm:text-[17px] leading-relaxed text-[var(--ink-secondary)]">
                Start organizing your job applications immediately in Guest Mode,
                or create a free account when you want cross-device cloud sync
                and private resume storage.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleContinueAsGuest}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-sage)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
                >
                  <span>Continue as Guest →</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuth("signup")}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--paper-surface-muted)]"
                >
                  <span>Create Free Account</span>
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <ScrollRevealCard delayMs={0} className="min-w-0 flex">
              <div className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-5 sm:p-6 paper-card-hover">
                <div className="text-base font-semibold text-[var(--ink-primary)]">
                  Guest Mode
                </div>
                <ul className="mt-3.5 space-y-2.5 text-sm text-[var(--ink-secondary)]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
                    <span>No registration required.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
                    <span>Start tracking immediately.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
                    <span>Data stored locally in the browser.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
                    <span>No automatic cross-device synchronization.</span>
                  </li>
                </ul>
              </div>
              </ScrollRevealCard>

              <ScrollRevealCard delayMs={100} className="min-w-0 flex">
              <div className="w-full rounded-xl border border-[var(--accent-sage)]/35 bg-[var(--accent-sage-soft)]/50 p-5 sm:p-6 paper-card-hover">
                <div className="text-base font-semibold text-[var(--accent-sage)]">
                  Free Account
                </div>
                <ul className="mt-3.5 space-y-2.5 text-sm text-[var(--ink-primary)]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-sage)]" />
                    <span>Secure account-based storage.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-sage)]" />
                    <span>Access data across devices.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-sage)]" />
                    <span>Cloud synchronization via Supabase.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-sage)]" />
                    <span>Private resume storage with signed URLs.</span>
                  </li>
                </ul>
              </div>
              </ScrollRevealCard>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Privacy and Security (Plain Ivory Band) */}
      <section
        id="security"
        data-guide-section="security"
        className="paper-plain border-y border-[var(--paper-border)]/80 py-14 lg:py-16"
      >
        <div className="mx-auto w-[94%] max-w-[1360px] sm:w-[92%]">
        <ScrollRevealCard>
        <div className="rounded-2xl border border-[var(--accent-sage)]/25 bg-[var(--accent-sage-soft)]/35 p-5 sm:p-9 lg:p-10 paper-sheet paper-card-hover">
          <div className="grid gap-6 lg:grid-cols-[1.3fr_auto] lg:items-center">
            <div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-6 w-6 text-[var(--accent-sage)]" />
                <h2 className="font-heading text-2xl font-semibold sm:text-3xl lg:text-[32px] leading-[1.2]">
                  Your Privacy. Our Priority.
                </h2>
              </div>
              <p className="mt-3 max-w-3xl text-base sm:text-[17px] leading-relaxed text-[var(--ink-secondary)]">
                Authenticated accounts are protected by PostgreSQL Row Level
                Security (RLS) so every application, interview, and note stays
                isolated to your account. Uploaded resumes sit in a private
                storage bucket accessed via time-limited signed URLs.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5 text-xs sm:text-sm text-[var(--ink-primary)]">
                {[
                  "Row Level Security",
                  "Authenticated Account Access",
                  "Private Resume Storage",
                  "Signed URL File Access",
                ].map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--paper-border)] bg-[var(--paper-surface)] px-3 py-1.5"
                  >
                    <Lock className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-center">
              <RabbitMascot expression="encouragement" withShield size={120} />
            </div>
          </div>
        </div>
        </ScrollRevealCard>
        </div>
      </section>

      {/* 8. Final Conversion Section (on Ruled Paper Canvas) */}
      <section
        data-guide-section="cta"
        className="mx-auto w-[94%] max-w-[1360px] py-14 sm:w-[92%] lg:py-20"
      >
        <ScrollRevealCard>
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-surface)] p-5 sm:p-9 lg:flex-row lg:items-center paper-sheet paper-card-hover">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-[var(--ink-primary)] sm:text-3xl lg:text-[32px] leading-[1.2]">
              Your Next Opportunity Deserves Better Organization.
            </h2>
            <p className="mt-2 text-base sm:text-[17px] text-[var(--ink-secondary)]">
              Bring your applications, interviews, and career progress together
              in one workspace.
            </p>
          </div>
          <div className="flex w-full sm:w-auto flex-col sm:flex-row flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openAuth("signup")}
              className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[var(--accent-sage)] px-6 py-3 text-[15px] font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
            >
              <span>Start Free</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => openAuth("signin")}
              className="min-h-[44px] w-full sm:w-auto rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-bg)] px-5 py-3 text-[15px] font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--paper-surface-muted)]"
            >
              Sign In
            </button>
          </div>
        </div>
        </ScrollRevealCard>
      </section>

      {/* 9. Footer */}
      <footer className="border-t border-[var(--paper-border)] bg-[var(--paper-surface)]">
        <div className="mx-auto flex w-[94%] max-w-[1360px] flex-col items-center justify-between gap-4 py-7 text-xs text-[var(--ink-muted)] sm:w-[92%] lg:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center lg:justify-start">
            <BrandLogoMark size={24} />
            <span className="font-semibold text-[var(--ink-primary)]">
              JobFitTracker
            </span>
            <span className="hidden sm:inline">• Calm, paper-inspired career journal</span>
            <span className="text-[var(--paper-border-strong)]">|</span>
            <span>Built by Vipul Singh</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5">
            <a href="#features" className="hover:text-[var(--ink-primary)]">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[var(--ink-primary)]">
              How It Works
            </a>
            <Link href="/privacy" className="hover:text-[var(--ink-primary)]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[var(--ink-primary)]">
              Terms of Service
            </Link>
            <a
              href="mailto:vipulsingh.prof@gmail.com"
              className="hover:text-[var(--ink-primary)]"
            >
              Contact
            </a>
            <div className="flex items-center gap-3.5 sm:border-l sm:border-[var(--paper-border)] sm:pl-4">
              <a
                href="https://www.linkedin.com/in/vipul-singh-46792a1a4/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Vipul Singh on LinkedIn"
                title="LinkedIn"
                className="text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href="https://vipulqa.netlify.app/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Vipul Singh Portfolio Website"
                title="Portfolio"
                className="text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
              >
                <Globe className="h-4 w-4" />
              </a>
              <a
                href="https://github.com/Vipulprof"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Vipul Singh on GitHub"
                title="GitHub"
                className="text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="mailto:vipulsingh.prof@gmail.com"
                aria-label="Email Vipul Singh"
                title="vipulsingh.prof@gmail.com"
                className="text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </footer>

      <RabbitScrollGuide />

      <AuthModal
        open={authOpen}
        mode={authMode}
        onModeChange={setAuthMode}
        onClose={() => setAuthOpen(false)}
      />
    </div>
  );
}
