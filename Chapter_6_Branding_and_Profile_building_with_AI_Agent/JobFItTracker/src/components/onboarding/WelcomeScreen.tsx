"use client";

import React from "react";
import { motion } from "framer-motion";
import { BookOpen, ArrowRight, CheckCircle2 } from "lucide-react";

interface WelcomeScreenProps {
  onStartBlank: () => void;
  onStartWithDemo: () => void;
}

export function WelcomeScreen({
  onStartBlank,
  onStartWithDemo,
}: WelcomeScreenProps) {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-8 notebook-bg">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative w-full max-w-4xl overflow-hidden rounded-3xl paper-sheet p-6 sm:p-10 md:p-12"
      >
        {/* Subtle notebook binding edge decoration */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-3 border-r border-[var(--paper-border)] bg-[var(--paper-surface-muted)]/70" />

        <div className="grid gap-8 md:grid-cols-[1.2fr_0.9fr] md:items-center pl-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--paper-border)] bg-[var(--paper-surface-muted)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)]">
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
              <span>JobFitTracker • Personal Career Journal</span>
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-4xl leading-tight">
              Your next opportunity deserves a better plan.
            </h1>

            <p className="mt-3 text-base leading-relaxed text-[var(--ink-secondary)]">
              Organize your applications, track every interview, and take control
              of your career journey.
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-[var(--ink-secondary)]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-sage)]" />
                <span>Drag-and-drop Kanban board & structured application logs</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-sage)]" />
                <span>Transparent Job Fit Analyzer & Resume version tracking</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-sage)]" />
                <span>100% private — stored locally in your browser&apos;s IndexedDB</span>
              </li>
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartBlank}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-sage)] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
              >
                <span>Let&apos;s Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onStartWithDemo}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] px-5 py-3 text-sm font-medium text-[var(--ink-primary)] transition hover:bg-[var(--paper-surface-muted)]"
              >
                <BookOpen className="h-4 w-4 text-[var(--accent-brown)]" />
                <span>Try Demo Data</span>
              </button>
            </div>
          </div>

          {/* Paper-journal decorative preview card */}
          <div className="relative rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-5 shadow-inner">
            <div className="text-xs font-semibold tracking-wide text-[var(--accent-brown)]">
              Week 14 • Active Pipeline
            </div>
            <div className="mt-3 space-y-2.5">
              {[
                {
                  company: "Linear Labs",
                  role: "Senior Product Engineer",
                  tag: "Interview",
                  color: "bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]",
                },
                {
                  company: "Vercel",
                  role: "QA Automation Architect",
                  tag: "Follow-up",
                  color: "bg-[var(--accent-brown-soft)] text-[var(--accent-brown)]",
                },
                {
                  company: "Raycast",
                  role: "Design Engineer",
                  tag: "Offer",
                  color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
                },
              ].map((card) => (
                <div
                  key={card.company}
                  className="flex items-center justify-between rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)] px-3.5 py-2.5 shadow-sm"
                >
                  <div>
                    <div className="text-xs font-semibold text-[var(--ink-primary)]">
                      {card.company}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">
                      {card.role}
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${card.color}`}
                  >
                    {card.tag}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-dashed border-[var(--paper-border-strong)] pt-3 text-[11px] text-[var(--ink-muted)]">
              <span>Job Fit Score</span>
              <span className="font-mono-num font-bold text-[var(--accent-sage)]">
                92 / 100
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
