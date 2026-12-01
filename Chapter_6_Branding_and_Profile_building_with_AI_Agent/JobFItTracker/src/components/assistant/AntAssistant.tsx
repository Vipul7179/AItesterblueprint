"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Minus, X, Check } from "lucide-react";
import { AntMascot, type AntExpression } from "./AntMascot";
import type { NavSection } from "@/types";

interface TutorialStep {
  title: string;
  message: string;
  expression: AntExpression;
  navigateTo?: NavSection;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: "Dashboard",
    message:
      "Hey! Welcome to your career journal. Here's where you can track your job search progress.",
    expression: "greeting",
    navigateTo: "dashboard",
  },
  {
    title: "Add Job",
    message:
      "Let's add your first opportunity. Enter the company name and job title to get started.",
    expression: "pointing",
  },
  {
    title: "Job Board",
    message:
      "Drag your applications between stages as you progress through your job search.",
    expression: "explaining",
    navigateTo: "board",
  },
  {
    title: "Follow-ups",
    message:
      "Don't forget to follow up with recruiters. I'll help you keep track.",
    expression: "thinking",
    navigateTo: "followups",
  },
  {
    title: "Analytics",
    message: "Here's an overview of your job search progress.",
    expression: "encouragement",
    navigateTo: "analytics",
  },
  {
    title: "Settings",
    message:
      "Customize your notebook theme, sound effects, and export backups anytime.",
    expression: "success",
    navigateTo: "settings",
  },
];

const CONTEXTUAL_TIPS: Record<
  NavSection,
  { title: string; message: string; expression: AntExpression }
> = {
  dashboard: {
    title: "Dashboard Tip",
    message:
      "Your summary cards and charts reflect your saved applications in real time.",
    expression: "explaining",
  },
  applications: {
    title: "My Applications Tip",
    message:
      "Use search, status filters, or the inline status dropdown to update records quickly.",
    expression: "pointing",
  },
  board: {
    title: "Job Board Tip",
    message:
      "Drag any card across columns to update its stage immediately and sync to your account.",
    expression: "encouragement",
  },
  followups: {
    title: "Follow-ups Tip",
    message:
      "Switch between the Follow-ups List and Calendar View to stay ahead of interviews.",
    expression: "thinking",
  },
  calendar: {
    title: "Calendar Tip",
    message:
      "Click any scheduled interview or follow-up to open its full application notes.",
    expression: "explaining",
  },
  analytics: {
    title: "Analytics Tip",
    message:
      "Monitor your conversion from submitted applications to interviews and offers.",
    expression: "encouragement",
  },
  resumes: {
    title: "Resume Library Tip",
    message:
      "Store PDF or DOCX resume versions privately and track interview performance.",
    expression: "explaining",
  },
  "fit-analyzer": {
    title: "Job Fit Tip",
    message:
      "Paste a job description to compare required skills against your profile.",
    expression: "thinking",
  },
  settings: {
    title: "Settings Tip",
    message:
      "You can restart the guided tutorial, toggle sound effects, or export JSON backups here.",
    expression: "idle",
  },
};

interface AntAssistantProps {
  tutorialOpen: boolean;
  activeSection: NavSection;
  onFinishTutorial: () => void;
  onNavigate: (section: NavSection) => void;
}

export function AntAssistant({
  tutorialOpen,
  activeSection,
  onFinishTutorial,
  onNavigate,
}: AntAssistantProps) {
  const [panelOpen, setPanelOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  // Sync panel state when tutorial starts
  useEffect(() => {
    if (tutorialOpen) {
      setStepIndex(0);
      setMinimized(false);
      setPanelOpen(true);
    }
  }, [tutorialOpen]);

  // Navigate to step's target section during active tutorial
  useEffect(() => {
    if (!tutorialOpen || !panelOpen || minimized) return;
    const step = TUTORIAL_STEPS[stepIndex];
    if (step?.navigateTo) {
      onNavigate(step.navigateTo);
    }
  }, [tutorialOpen, panelOpen, minimized, stepIndex, onNavigate]);

  const currentStep = TUTORIAL_STEPS[stepIndex];
  const isLastStep = stepIndex === TUTORIAL_STEPS.length - 1;
  const contextualTip = CONTEXTUAL_TIPS[activeSection] || CONTEXTUAL_TIPS.dashboard;

  const activeExpression: AntExpression = minimized
    ? "sleeping"
    : tutorialOpen
    ? currentStep.expression
    : panelOpen
    ? contextualTip.expression
    : "sleeping";

  const handleClose = () => {
    setPanelOpen(false);
    setMinimized(false);
    if (tutorialOpen) {
      onFinishTutorial();
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end pb-[env(safe-area-inset-bottom)] sm:bottom-5 sm:right-5">
      <AnimatePresence>
        {panelOpen && !minimized && (
          <motion.aside
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            aria-label="JobFitTracker Career Assistant"
            className="mb-3 w-[calc(100vw-2rem)] max-w-[345px] rounded-xl paper-sheet p-4 shadow-lg"
          >
            {/* Header Controls */}
            <div className="flex items-center justify-between border-b border-[var(--paper-border)] pb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[var(--ink-primary)]">
                  {tutorialOpen ? currentStep.title : contextualTip.title}
                </span>
                {tutorialOpen && (
                  <span className="font-mono-num rounded bg-[var(--accent-sage-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-sage)]">
                    {stepIndex + 1}/{TUTORIAL_STEPS.length}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMinimized(true)}
                  aria-label="Minimize assistant"
                  title="Minimize"
                  className="rounded-lg p-1 text-[var(--ink-muted)] hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close assistant"
                  title="Close"
                  className="rounded-lg p-1 text-[var(--ink-muted)] hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Character + Speech Bubble */}
            <div className="mt-3 flex items-center gap-3">
              <div className="shrink-0">
                <AntMascot
                  expression={activeExpression}
                  size={74}
                  paused={!panelOpen || minimized}
                />
              </div>

              <div className="relative flex-1 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-3 text-xs leading-relaxed text-[var(--ink-primary)]">
                {tutorialOpen ? currentStep.message : contextualTip.message}
              </div>
            </div>

            {/* Footer Actions */}
            {tutorialOpen ? (
              <div className="mt-3.5 flex items-center justify-between border-t border-[var(--paper-border)] pt-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  Skip tutorial
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={stepIndex === 0}
                    onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--paper-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)] disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Prev</span>
                  </button>

                  {isLastStep ? (
                    <button
                      type="button"
                      onClick={onFinishTutorial}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-sage)] px-3 py-1.5 text-xs font-semibold text-white hover:brightness-105"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Finish</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setStepIndex((i) =>
                          Math.min(TUTORIAL_STEPS.length - 1, i + 1)
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-sage)] px-3 py-1.5 text-xs font-semibold text-white hover:brightness-105"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-3 flex items-center justify-end border-t border-[var(--paper-border)] pt-2.5">
                <button
                  type="button"
                  onClick={handleClose}
                  className="text-xs font-medium text-[var(--accent-sage)] hover:underline"
                >
                  Got it
                </button>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Floating Assistant Launcher Button */}
      <button
        type="button"
        onClick={() => {
          if (minimized) {
            setMinimized(false);
            setPanelOpen(true);
          } else {
            setPanelOpen((o) => !o);
          }
        }}
        aria-label={
          panelOpen && !minimized
            ? "Hide Career Assistant"
            : "Open Career Assistant"
        }
        title="Career Assistant"
        className="group flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] shadow-md transition hover:-translate-y-0.5 hover:border-[var(--accent-sage)]"
      >
        <AntMascot
          expression={panelOpen && !minimized ? activeExpression : "sleeping"}
          size={42}
          paused={!panelOpen || minimized}
        />
      </button>
    </div>
  );
}
