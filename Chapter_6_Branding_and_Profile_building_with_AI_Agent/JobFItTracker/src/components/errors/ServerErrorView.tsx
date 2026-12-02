"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, RotateCcw, Wrench } from "lucide-react";
import { RabbitMascot } from "@/components/assistant/RabbitMascot";
import { BrandLogo } from "@/components/ui/BrandLogo";

interface ServerErrorViewProps {
  error?: Error & { digest?: string };
  reset: () => void;
}

export function ServerErrorView({ error, reset }: ServerErrorViewProps) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (error) {
      // Log safely without exposing sensitive details in UI
      console.error(
        "[JobFitTracker Error Boundary]",
        error.digest ? `digest=${error.digest}` : error.name
      );
    }
  }, [error]);

  return (
    <div className="min-h-screen notebook-bg text-[var(--ink-primary)] flex flex-col">
      <header className="border-b border-[var(--paper-border)] bg-[var(--paper-surface)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-[94%] max-w-6xl items-center justify-between sm:w-[92%]">
          <Link href="/" className="flex items-center">
            <BrandLogo size={34} subtitle="your career journal" />
          </Link>
          <Link
            href="/dashboard"
            className="rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--paper-surface-muted)]"
          >
            Dashboard
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="w-full max-w-xl rounded-2xl p-7 sm:p-10 text-center paper-sheet"
        >
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-1 text-xs font-medium text-[var(--accent-terracotta)]">
            <Wrench className="h-3.5 w-3.5" />
            <span>Temporary Hiccup</span>
          </div>

          <div className="mt-4 font-heading text-6xl font-bold tracking-tight text-[var(--accent-brown)] sm:text-7xl">
            500
          </div>

          <div className="mt-2 flex items-center justify-center">
            <div className="relative inline-flex items-center justify-center">
              <RabbitMascot expression="encouragement" size={136} />
              <span
                aria-hidden="true"
                className="absolute -right-1 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] text-[var(--accent-sage)] shadow-sm"
              >
                <Wrench className="h-4 w-4" />
              </span>
            </div>
          </div>

          <h1 className="mt-3 font-heading text-2xl font-semibold text-[var(--ink-primary)] sm:text-3xl">
            Something went wrong!
          </h1>

          <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)]">
            We encountered an unexpected issue. Your career journey is important
            to us. Please try again.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-sage)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Try Again</span>
            </button>

            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--paper-surface-muted)] active:scale-[0.98]"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="h-4 w-4 text-[var(--accent-brown)]" />
            </Link>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
