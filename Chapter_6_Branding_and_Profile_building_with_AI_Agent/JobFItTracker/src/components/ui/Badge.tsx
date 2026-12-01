"use client";

import React from "react";
import type { JobStatus, PriorityLevel } from "@/types";
import { cn } from "@/lib/utils/cn";

export const STATUS_STYLES: Record<
  string,
  { bg: string; text: string; border: string; dot: string }
> = {
  Wishlist: {
    bg: "bg-[var(--paper-surface-muted)]",
    text: "text-[var(--ink-secondary)]",
    border: "border-[var(--paper-border-strong)]",
    dot: "bg-[var(--ink-muted)]",
  },
  Applied: {
    bg: "bg-[var(--accent-blue-soft)]",
    text: "text-[var(--accent-blue)]",
    border: "border-[var(--accent-blue)]/25",
    dot: "bg-[var(--accent-blue)]",
  },
  "Follow-up": {
    bg: "bg-[var(--accent-brown-soft)]",
    text: "text-[var(--accent-brown)]",
    border: "border-[var(--accent-brown)]/25",
    dot: "bg-[var(--accent-brown)]",
  },
  Interview: {
    bg: "bg-[var(--accent-sage-soft)]",
    text: "text-[var(--accent-sage)]",
    border: "border-[var(--accent-sage)]/30",
    dot: "bg-[var(--accent-sage)]",
  },
  Offer: {
    bg: "bg-emerald-500/12",
    text: "text-emerald-700 dark:text-emerald-400",
    border: "border-emerald-500/30",
    dot: "bg-emerald-600 dark:bg-emerald-400",
  },
  Rejected: {
    bg: "bg-[var(--accent-terracotta-soft)]",
    text: "text-[var(--accent-terracotta)]",
    border: "border-[var(--accent-terracotta)]/25",
    dot: "bg-[var(--accent-terracotta)]",
  },
};

export const CUSTOM_STATUS_STYLE = {
  bg: "bg-[var(--accent-sage-soft)]/70",
  text: "text-[var(--accent-sage)]",
  border: "border-[var(--accent-sage)]/25",
  dot: "bg-[var(--accent-sage)]",
};

export function StatusBadge({
  status,
  className,
}: {
  status: JobStatus;
  className?: string;
}) {
  const s = STATUS_STYLES[status] || CUSTOM_STATUS_STYLE;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        s.bg,
        s.text,
        s.border,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
      {status}
    </span>
  );
}

export function PriorityBadge({
  priority,
  className,
}: {
  priority: PriorityLevel;
  className?: string;
}) {
  const map: Record<PriorityLevel, string> = {
    High: "bg-[var(--accent-terracotta-soft)] text-[var(--accent-terracotta)] border-[var(--accent-terracotta)]/25",
    Medium:
      "bg-[var(--accent-brown-soft)] text-[var(--accent-brown)] border-[var(--accent-brown)]/25",
    Low: "bg-[var(--paper-surface-muted)] text-[var(--ink-muted)] border-[var(--paper-border)]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
        map[priority],
        className
      )}
    >
      {priority}
    </span>
  );
}
