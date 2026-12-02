"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";

interface ScrollRevealCardProps {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}

/**
 * Progressive scroll-reveal wrapper using IntersectionObserver.
 * Content starts visible on SSR / no-JS / reduced-motion, and elements
 * below the initial fold smoothly fade + translate up once when entering view.
 */
export function ScrollRevealCard({
  children,
  delayMs = 0,
  className,
}: ScrollRevealCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"idle" | "hidden" | "visible">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced || typeof IntersectionObserver === "undefined") {
      setPhase("visible");
      return;
    }

    const rect = el.getBoundingClientRect();
    // Already near or inside initial viewport: keep immediately visible
    if (rect.top <= window.innerHeight * 0.94) {
      setPhase("visible");
      return;
    }

    setPhase("hidden");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setPhase("visible");
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={
        phase === "visible" && delayMs > 0
          ? { transitionDelay: `${delayMs}ms` }
          : undefined
      }
      className={cn(
        "scroll-reveal-card",
        phase === "hidden" && "scroll-reveal-hidden",
        phase === "visible" && "scroll-reveal-visible",
        className
      )}
    >
      {children}
    </div>
  );
}
