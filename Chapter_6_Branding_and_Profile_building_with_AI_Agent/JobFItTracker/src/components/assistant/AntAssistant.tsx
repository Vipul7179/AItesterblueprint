"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Minus, Sparkles, X, Check } from "lucide-react";
import { RabbitMascot, type MascotExpression } from "./RabbitMascot";
import {
  subscribeAvatarEvents,
  type AvatarAnimationName,
} from "@/components/3d_avatars/avatarEvents";
import type { NavSection } from "@/types";

interface TutorialStep {
  title: string;
  message: string;
  expression: MascotExpression;
  navigateTo?: NavSection;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: "Your Career Profile",
    message:
      "Hey! Welcome to your career journal. Your profile skills and target role power your workspace.",
    expression: "greeting",
    navigateTo: "dashboard",
  },
  {
    title: "Add Your First Job",
    message:
      "Click Add Job anytime to log a new opportunity—just a company name and job title gets you started.",
    expression: "pointing",
  },
  {
    title: "Kanban Columns",
    message:
      "Your Job Board organizes roles across six stages: Wishlist, Applied, Follow-up, Interview, Offer, and Rejected.",
    expression: "explaining",
    navigateTo: "board",
  },
  {
    title: "Move Applications",
    message:
      "Drag cards smoothly between columns as you progress—every move saves immediately to your account.",
    expression: "walking",
    navigateTo: "board",
  },
  {
    title: "Schedule Interviews",
    message:
      "Add interview dates and meeting links inside any job card, then view them on your Calendar.",
    expression: "thinking",
    navigateTo: "followups",
  },
  {
    title: "Create Follow-ups",
    message:
      "Set recruiter follow-up dates so overdue and upcoming check-ins stay organized in one place.",
    expression: "encouragement",
    navigateTo: "followups",
  },
  {
    title: "Understand Analytics",
    message:
      "Track your conversion rates and weekly momentum in Analytics. Ready to organize your search!",
    expression: "success",
    navigateTo: "analytics",
  },
];

const CONTEXTUAL_TIPS: Record<
  NavSection,
  { title: string; message: string; expression: MascotExpression }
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
      "Restart the guided tutorial, toggle sound effects, or export JSON backups here.",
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
  const [liveAnimation, setLiveAnimation] =
    useState<AvatarAnimationName>("Wave");
  const [eventTip, setEventTip] = useState<{
    title?: string;
    message: string;
  } | null>(null);
  const animTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevSectionRef = useRef<NavSection>(activeSection);

  const scheduleReturnToIdle = useCallback((delayMs: number) => {
    if (animTimerRef.current) clearTimeout(animTimerRef.current);
    animTimerRef.current = setTimeout(() => {
      setLiveAnimation("Idle");
    }, delayMs);
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeAvatarEvents((detail) => {
      setLiveAnimation(detail.animation);
      if (detail.animation === "Walk" || detail.animation === "Run") {
        scheduleReturnToIdle(detail.durationMs ?? 1250);
      }
      if (detail.tipMessage) {
        setEventTip({ title: detail.tipTitle, message: detail.tipMessage });
        if (tipTimerRef.current) clearTimeout(tipTimerRef.current);
        tipTimerRef.current = setTimeout(() => setEventTip(null), 4500);
      }
    });
    return () => {
      unsubscribe();
      if (animTimerRef.current) clearTimeout(animTimerRef.current);
      if (tipTimerRef.current) clearTimeout(tipTimerRef.current);
    };
  }, [scheduleReturnToIdle]);

  useEffect(() => {
    if (prevSectionRef.current !== activeSection) {
      prevSectionRef.current = activeSection;
      setLiveAnimation("Walk");
      scheduleReturnToIdle(950);
    }
  }, [activeSection, scheduleReturnToIdle]);

  const handleAvatarComplete = useCallback((completed: AvatarAnimationName) => {
    if (completed === "Wave" || completed === "Jump") {
      setLiveAnimation("Idle");
    }
  }, []);

  useEffect(() => {
    if (tutorialOpen) {
      setStepIndex(0);
      setMinimized(false);
      setPanelOpen(true);
    }
  }, [tutorialOpen]);

  useEffect(() => {
    if (!tutorialOpen || !panelOpen || minimized) return;
    const step = TUTORIAL_STEPS[stepIndex];
    if (step?.navigateTo) {
      onNavigate(step.navigateTo);
    }
  }, [tutorialOpen, panelOpen, minimized, stepIndex, onNavigate]);

  const currentStep = TUTORIAL_STEPS[stepIndex];
  const isLastStep = stepIndex === TUTORIAL_STEPS.length - 1;
  const contextualTip =
    CONTEXTUAL_TIPS[activeSection] || CONTEXTUAL_TIPS.dashboard;

  const activeExpression: MascotExpression = minimized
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
            className="mb-3 w-[calc(100vw-2rem)] max-w-[350px] rounded-xl paper-sheet p-4 shadow-lg"
          >
            <div className="flex items-center justify-between border-b border-[var(--paper-border)] pb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[var(--ink-primary)]">
                  {tutorialOpen
                    ? currentStep.title
                    : eventTip?.title ?? contextualTip.title}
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

            <div className="mt-3 flex items-center gap-3">
              <div className="shrink-0">
                <RabbitMascot
                  expression={activeExpression}
                  animation={liveAnimation}
                  size={76}
                  interactive
                  paused={!panelOpen || minimized}
                  onAnimationComplete={handleAvatarComplete}
                />
              </div>

              <div className="relative flex-1 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-3 text-xs leading-relaxed text-[var(--ink-primary)]">
                {tutorialOpen
                  ? currentStep.message
                  : eventTip?.message ?? contextualTip.message}
              </div>
            </div>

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
                      onClick={() => {
                        setLiveAnimation("Jump");
                        onFinishTutorial();
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-sage)] px-3 py-1.5 text-xs font-semibold text-white hover:brightness-105 active:scale-[0.98]"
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
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-sage)] px-3 py-1.5 text-xs font-semibold text-white hover:brightness-105 active:scale-[0.98]"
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
        className="group flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] shadow-md transition hover:-translate-y-0.5 hover:border-[var(--accent-sage)] active:scale-[0.96]"
      >
        <span className="sr-only">Career Assistant</span>
        {panelOpen && !minimized ? (
          <Sparkles className="h-5 w-5 text-[var(--accent-sage)]" />
        ) : (
          <RabbitMascot
            expression={panelOpen && !minimized ? activeExpression : "idle"}
            animation={liveAnimation}
            size={44}
            onAnimationComplete={handleAvatarComplete}
          />
        )}
      </button>
    </div>
  );
}
