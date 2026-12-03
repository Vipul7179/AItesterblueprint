"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import {
  RabbitMascot,
  type MascotExpression,
} from "@/components/assistant/RabbitMascot";
import type { AvatarAnimationName } from "@/components/3d_avatars/avatarEvents";

type GuideSectionId =
  | "hero"
  | "kanban"
  | "applications"
  | "followups"
  | "resumes"
  | "calendar"
  | "analytics"
  | "security"
  | "cta";

interface GuideStop {
  label: string;
  message: string;
  expression: MascotExpression;
  withShield?: boolean;
}

const GUIDE_STOPS: Record<GuideSectionId, GuideStop> = {
  hero: {
    label: "Career Buddy",
    message:
      "Hi! I'm your career buddy. Let me show you how JobFitTracker makes your job search easier.",
    expression: "greeting",
  },
  kanban: {
    label: "Job Board",
    message:
      "Drag and drop your job applications to track their progress through different stages.",
    expression: "pointing",
  },
  applications: {
    label: "My Applications",
    message:
      "Keep all your job details, company information, and application notes organized in one place.",
    expression: "explaining",
  },
  followups: {
    label: "Follow-ups",
    message:
      "Never miss an important recruiter follow-up. Keep track of your next steps.",
    expression: "thinking",
  },
  resumes: {
    label: "Resume Library",
    message:
      "Store and organize your resumes so you can easily find the right version.",
    expression: "explaining",
  },
  calendar: {
    label: "Interview Calendar",
    message:
      "Keep track of upcoming interviews, meeting details, and preparation notes.",
    expression: "greeting",
  },
  analytics: {
    label: "Analytics",
    message:
      "See your application progress, interview activity, and career search performance.",
    expression: "encouragement",
  },
  security: {
    label: "Privacy & Security",
    message:
      "Your career data stays protected with account-level security and private resume storage.",
    expression: "encouragement",
    withShield: true,
  },
  cta: {
    label: "Get Started",
    message: "You're ready! Start organizing your job search today.",
    expression: "happy",
  },
};

export function RabbitScrollGuide() {
  const prefersReduced = useReducedMotion();
  const [dismissed, setDismissed] = useState(false);
  const [activeId, setActiveId] = useState<GuideSectionId>("hero");
  const [scrollDrift, setScrollDrift] = useState(0);
  const [avatarAnimation, setAvatarAnimation] =
    useState<AvatarAnimationName>("Wave");
  const lastActiveRef = useRef<GuideSectionId>("hero");
  const scrollStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const celebratedCtaRef = useRef(false);

  const handleAnimationComplete = useCallback(
    (completed: AvatarAnimationName) => {
      if (completed === "Wave" || completed === "Jump") {
        setAvatarAnimation("Idle");
      }
    },
    []
  );

  // Observe landing sections cleanly without re-triggering on tiny scroll jitter
  useEffect(() => {
    if (dismissed || typeof window === "undefined") return;
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("[data-guide-section]")
    );
    if (targets.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        let bestId: GuideSectionId | null = null;
        let bestRatio = 0;

        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.getAttribute(
            "data-guide-section"
          ) as GuideSectionId | null;
          if (id && GUIDE_STOPS[id] && entry.intersectionRatio >= bestRatio) {
            bestRatio = entry.intersectionRatio;
            bestId = id;
          }
        }

        if (bestId && bestId !== lastActiveRef.current) {
          lastActiveRef.current = bestId;
          setActiveId(bestId);
          if (bestId === "cta" && !celebratedCtaRef.current) {
            celebratedCtaRef.current = true;
            setAvatarAnimation("Jump");
          } else {
            setAvatarAnimation((curr) =>
              curr === "Wave" || curr === "Jump" ? curr : "Walk"
            );
          }
        }
      },
      {
        threshold: [0.25, 0.5, 0.75],
        rootMargin: "-10% 0px -20% 0px",
      }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [dismissed]);

  // Subtle smooth scroll-linked drift + Walk while scrolling, returning to Idle when stopped
  useEffect(() => {
    if (dismissed || prefersReduced || typeof window === "undefined") return;
    let rafId = 0;
    const onScroll = () => {
      setAvatarAnimation((curr) =>
        curr === "Jump" || curr === "Wave" ? curr : "Walk"
      );
      if (scrollStopTimerRef.current) {
        clearTimeout(scrollStopTimerRef.current);
      }
      scrollStopTimerRef.current = setTimeout(() => {
        setAvatarAnimation((curr) => (curr === "Walk" ? "Idle" : curr));
      }, 650);

      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const y = window.scrollY || 0;
        const wave = Math.sin(y / 220) * 6;
        setScrollDrift(wave);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (scrollStopTimerRef.current) clearTimeout(scrollStopTimerRef.current);
    };
  }, [dismissed, prefersReduced]);

  if (dismissed) {
    return null;
  }

  const current = GUIDE_STOPS[activeId];

  return (
    <aside
      aria-label="Interactive Rabbit Career Guide"
      className="pointer-events-none fixed bottom-3 right-3 z-40 flex max-w-[calc(100vw-1.5rem)] items-end gap-2 sm:bottom-6 sm:right-6 sm:max-w-[360px] sm:gap-2.5"
    >
      {/* Speech Bubble */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeId}
          initial={prefersReduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="pointer-events-auto relative rounded-2xl border border-[var(--paper-border-strong)] bg-[var(--paper-surface)]/95 p-3 sm:p-3.5 shadow-md backdrop-blur-sm"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-sage)]">
              {current.label}
            </span>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss career guide"
              title="Dismiss guide"
              className="-mr-1 -mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] transition hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1 text-xs sm:text-[13px] leading-snug text-[var(--ink-primary)]">
            {current.message}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Rabbit Guide Avatar */}
      <div
        className="pointer-events-auto shrink-0 rounded-2xl border border-[var(--paper-border-strong)] bg-[var(--paper-surface)]/95 p-1 shadow-md transition-transform duration-300 ease-out"
        style={
          prefersReduced
            ? undefined
            : { transform: `translate3d(0, ${scrollDrift.toFixed(1)}px, 0)` }
        }
      >
        <div className="sm:hidden">
          <RabbitMascot
            expression={current.expression}
            animation={avatarAnimation}
            withShield={current.withShield}
            size={54}
            interactive
            paused={Boolean(prefersReduced)}
            onAnimationComplete={handleAnimationComplete}
          />
        </div>
        <div className="hidden sm:block">
          <RabbitMascot
            expression={current.expression}
            animation={avatarAnimation}
            withShield={current.withShield}
            size={72}
            interactive
            paused={Boolean(prefersReduced)}
            onAnimationComplete={handleAnimationComplete}
          />
        </div>
      </div>
    </aside>
  );
}
