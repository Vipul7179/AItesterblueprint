"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { RabbitMascot } from "@/components/assistant/RabbitMascot";
import { BrandLogo } from "@/components/ui/BrandLogo";

const LOADING_MESSAGES = [
  "Organizing your career journal...",
  "Preparing your applications...",
  "Getting your workspace ready...",
  "Almost there...",
];

const PIPELINE_MINI_CARDS = [
  {
    stage: "Applied",
    dot: "bg-[var(--accent-blue)]",
    pill: "bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]",
  },
  {
    stage: "Interview",
    dot: "bg-[var(--accent-sage)]",
    pill: "bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]",
  },
  {
    stage: "Offer",
    dot: "bg-emerald-600 dark:bg-emerald-400",
    pill: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  },
];

export function CareerJournalLoader({
  title = "Preparing Your Career Journal",
}: {
  title?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={title}
      className="min-h-screen notebook-bg text-[var(--ink-primary)] flex flex-col items-center justify-center px-4 py-10"
    >
      <div className="w-full max-w-md rounded-2xl p-7 sm:p-9 text-center paper-sheet">
        {/* Centered Brand Logo */}
        <div className="flex justify-center">
          <BrandLogo size={38} subtitle="your career journal" />
        </div>

        {/* Mascot + Circular Progress Ring */}
        <div className="relative mx-auto mt-6 flex h-40 w-40 items-center justify-center">
          <motion.svg
            viewBox="0 0 160 160"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
            animate={prefersReduced ? undefined : { rotate: 360 }}
            transition={
              prefersReduced
                ? undefined
                : { duration: 3.2, repeat: Infinity, ease: "linear" }
            }
          >
            <circle
              cx="80"
              cy="80"
              r="72"
              fill="none"
              stroke="var(--paper-border)"
              strokeWidth="3.5"
            />
            <circle
              cx="80"
              cy="80"
              r="72"
              fill="none"
              stroke="var(--accent-sage)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="115 340"
            />
          </motion.svg>

          <motion.div
            animate={prefersReduced ? undefined : { y: [0, -4, 0] }}
            transition={
              prefersReduced
                ? undefined
                : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
            }
          >
            <RabbitMascot expression="walking" size={116} />
          </motion.div>
        </div>

        <h1 className="mt-4 font-heading text-lg font-semibold text-[var(--ink-primary)] sm:text-xl">
          {title}
        </h1>

        {/* Rotating tasteful message */}
        <div className="mt-1.5 h-6 flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={LOADING_MESSAGES[messageIndex]}
              initial={prefersReduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className="text-xs sm:text-sm font-medium text-[var(--ink-secondary)]"
            >
              {LOADING_MESSAGES[messageIndex]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Organized Pipeline Mini-Card Sequence */}
        <div
          aria-hidden="true"
          className="mt-6 grid grid-cols-3 gap-2.5 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-3"
        >
          {PIPELINE_MINI_CARDS.map((card, idx) => (
            <motion.div
              key={card.stage}
              animate={
                prefersReduced
                  ? undefined
                  : {
                      y: [0, -3, 0],
                      opacity: [0.82, 1, 0.82],
                    }
              }
              transition={
                prefersReduced
                  ? undefined
                  : {
                      duration: 2.1,
                      delay: idx * 0.28,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
              }
              className="rounded-lg border border-[var(--paper-border)] bg-[var(--paper-surface)] p-2 text-left shadow-2xs"
            >
              <div className="flex items-center gap-1.5">
                <span className={`h-1.5 w-1.5 rounded-full ${card.dot}`} />
                <span className="truncate text-[10px] font-semibold text-[var(--ink-primary)]">
                  {card.stage}
                </span>
              </div>
              <div className="mt-1.5 space-y-1">
                <div className="h-1.5 w-4/5 rounded bg-[var(--paper-surface-muted)]" />
                <div className="h-1.5 w-3/5 rounded bg-[var(--paper-surface-muted)]" />
              </div>
              <div className="mt-2">
                <span
                  className={`inline-block rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${card.pill}`}
                >
                  Synced
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
