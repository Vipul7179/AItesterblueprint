"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X, Check } from "lucide-react";
import type { NavSection } from "@/types";

interface TourStep {
  title: string;
  description: string;
  selector: string;
  navigateTo?: NavSection;
}

const TOUR_STEPS: TourStep[] = [
  {
    title: "Dashboard",
    description:
      "See your overall job search progress, real-time status metrics, upcoming follow-ups, and recent journal activity.",
    selector: '[data-tour="tour-dashboard"]',
    navigateTo: "dashboard",
  },
  {
    title: "Job Board",
    description:
      "Organize applications across six visual stages with smooth drag-and-drop and instant IndexedDB persistence.",
    selector: '[data-tour="tour-board"]',
    navigateTo: "board",
  },
  {
    title: "Add Job",
    description:
      "Save new job opportunities from anywhere in the app using this quick-add slide-over panel.",
    selector: '[data-tour="tour-add-job"]',
  },
  {
    title: "Follow-ups",
    description:
      "Track recruiter check-ins, overdue reminders, and scheduled interviews so nothing slips through the cracks.",
    selector: '[data-tour="tour-followups"]',
    navigateTo: "followups",
  },
  {
    title: "Analytics",
    description:
      "Understand your application performance, conversion rates, and weekly momentum with interactive charts.",
    selector: '[data-tour="tour-analytics"]',
    navigateTo: "analytics",
  },
  {
    title: "Settings & Data",
    description:
      "Customize your career profile, switch between Cream Paper and Dark Ink themes, or export a JSON backup anytime.",
    selector: '[data-tour="tour-settings"]',
    navigateTo: "settings",
  },
];

interface GuidedTourProps {
  open: boolean;
  onFinish: () => void;
  onNavigate: (section: NavSection) => void;
}

export function GuidedTour({ open, onFinish, onNavigate }: GuidedTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const currentStep = TOUR_STEPS[stepIndex];

  useEffect(() => {
    if (!open) {
      setStepIndex(0);
      return;
    }
    if (currentStep.navigateTo) {
      onNavigate(currentStep.navigateTo);
    }
    const timer = setTimeout(() => {
      const el = document.querySelector(currentStep.selector);
      if (el) {
        setRect(el.getBoundingClientRect());
      } else {
        setRect(null);
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [open, stepIndex, currentStep, onNavigate]);

  if (!open) return null;

  const isLast = stepIndex === TOUR_STEPS.length - 1;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 pointer-events-auto">
        {/* Dimmed backdrop */}
        <div className="fixed inset-0 bg-[#1a1816]/45" onClick={onFinish} />

        {/* Highlight Ring */}
        {rect && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              top: rect.top - 4,
              left: rect.left - 4,
              width: rect.width + 8,
              height: rect.height + 8,
            }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none fixed z-50 rounded-xl border-2 border-[var(--accent-sage)] shadow-[0_0_0_9999px_rgba(26,24,22,0.35)]"
          />
        )}

        {/* Tour Card */}
        <motion.div
          key={stepIndex}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed bottom-6 right-6 z-50 w-[calc(100vw-3rem)] max-w-sm rounded-2xl p-5 paper-sheet"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-num rounded-full bg-[var(--accent-sage-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-sage)]">
              Step {stepIndex + 1} of {TOUR_STEPS.length}
            </span>
            <button
              type="button"
              onClick={onFinish}
              className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              <span>Skip Tour</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <h3 className="mt-3 text-base font-bold text-[var(--ink-primary)]">
            {currentStep.title}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
            {currentStep.description}
          </p>

          {/* Progress Dots */}
          <div className="mt-4 flex items-center gap-1.5">
            {TOUR_STEPS.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all ${
                  idx === stepIndex
                    ? "w-5 bg-[var(--accent-sage)]"
                    : "w-1.5 bg-[var(--paper-border-strong)]"
                }`}
              />
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[var(--paper-border)] pt-3">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={onFinish}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-sage)] px-3.5 py-1.5 text-xs font-semibold text-white hover:brightness-105"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Finish Tour</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-sage)] px-3.5 py-1.5 text-xs font-semibold text-white hover:brightness-105"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
