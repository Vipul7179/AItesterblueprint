"use client";

import React from "react";
import type { NavSection } from "@/types";
import { cn } from "@/lib/utils/cn";

function SkeletonBar({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-[var(--paper-surface-muted)]",
        className
      )}
    />
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="rounded-2xl p-5 sm:p-6 paper-sheet">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="space-y-2.5 flex-1">
            <SkeletonBar className="h-3.5 w-40" />
            <SkeletonBar className="h-7 w-72 max-w-full" />
            <SkeletonBar className="h-4 w-64 max-w-full" />
          </div>
          <div className="flex items-center gap-2.5">
            <SkeletonBar className="h-9 w-24 rounded-xl" />
            <SkeletonBar className="h-9 w-32 rounded-xl" />
            <SkeletonBar className="h-9 w-32 rounded-xl" />
          </div>
        </div>
      </div>

      {/* 6 Statistics Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="rounded-2xl p-4 paper-sheet space-y-3">
            <SkeletonBar className="h-8 w-8 rounded-xl" />
            <SkeletonBar className="h-8 w-12" />
            <SkeletonBar className="h-3.5 w-20" />
            <SkeletonBar className="h-3 w-24" />
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-5 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, idx) => (
          <div key={idx} className="rounded-2xl p-5 paper-sheet space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1.5">
                <SkeletonBar className="h-4 w-40" />
                <SkeletonBar className="h-3 w-52" />
              </div>
              <SkeletonBar className="h-4 w-24" />
            </div>
            <SkeletonBar className="h-[220px] w-full rounded-xl" />
          </div>
        ))}
      </div>

      {/* Upcoming Schedule & Recent Activity Row */}
      <div className="grid gap-5 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, idx) => (
          <div key={idx} className="rounded-2xl p-5 paper-sheet space-y-3">
            <div className="space-y-1.5 border-b border-[var(--paper-border)] pb-3">
              <SkeletonBar className="h-4 w-48" />
              <SkeletonBar className="h-3 w-56" />
            </div>
            {Array.from({ length: 3 }).map((__, rowIdx) => (
              <SkeletonBar key={rowIdx} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function KanbanSkeleton() {
  const columnCardCounts = [2, 3, 2, 2, 1, 1];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SkeletonBar className="h-4 w-56" />
        <SkeletonBar className="h-9 w-28 rounded-xl" />
      </div>

      <div className="flex gap-3.5 overflow-x-auto pb-2">
        {columnCardCounts.map((count, colIdx) => (
          <div
            key={colIdx}
            className="flex h-[calc(100vh-14.5rem)] min-h-[460px] w-[285px] shrink-0 flex-col rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)]/80"
          >
            <div className="flex items-center justify-between border-b border-[var(--paper-border)] px-3 py-3">
              <div className="flex items-center gap-2">
                <SkeletonBar className="h-2.5 w-2.5 rounded-full" />
                <SkeletonBar className="h-3.5 w-20" />
                <SkeletonBar className="h-5 w-7 rounded-full" />
              </div>
              <div className="flex gap-1">
                <SkeletonBar className="h-5 w-5 rounded" />
                <SkeletonBar className="h-5 w-5 rounded" />
              </div>
            </div>

            <div className="flex-1 space-y-2.5 p-2.5">
              {Array.from({ length: count }).map((_, cardIdx) => (
                <div
                  key={cardIdx}
                  className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3.5 space-y-3"
                >
                  <div className="flex items-center gap-2.5">
                    <SkeletonBar className="h-8 w-8 shrink-0 rounded-lg" />
                    <div className="flex-1 space-y-1.5">
                      <SkeletonBar className="h-3.5 w-28" />
                      <SkeletonBar className="h-3 w-36" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-dashed border-[var(--paper-border)] pt-2.5">
                    <SkeletonBar className="h-5 w-16 rounded-full" />
                    <SkeletonBar className="h-3 w-14" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ApplicationsSkeleton() {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-4 paper-sheet">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <SkeletonBar className="h-9 flex-1 rounded-xl" />
          <div className="flex flex-wrap items-center gap-2">
            <SkeletonBar className="h-9 w-32 rounded-xl" />
            <SkeletonBar className="h-9 w-32 rounded-xl" />
            <SkeletonBar className="h-9 w-24 rounded-xl" />
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl paper-sheet">
        <div className="grid grid-cols-6 gap-4 border-b border-[var(--paper-border)] bg-[var(--paper-surface-muted)]/60 px-4 py-3">
          {["w-28", "w-16", "w-16", "w-20", "w-20", "w-16"].map((w, i) => (
            <SkeletonBar key={i} className={cn("h-3.5", w)} />
          ))}
        </div>
        <div className="divide-y divide-[var(--paper-border)]">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="grid grid-cols-6 items-center gap-4 px-4 py-3.5"
            >
              <div className="space-y-1.5">
                <SkeletonBar className="h-3.5 w-28" />
                <SkeletonBar className="h-3 w-36" />
              </div>
              <SkeletonBar className="h-5 w-20 rounded-full" />
              <SkeletonBar className="h-5 w-14 rounded-full" />
              <SkeletonBar className="h-3.5 w-20" />
              <SkeletonBar className="h-3.5 w-20" />
              <div className="flex gap-2">
                <SkeletonBar className="h-7 w-7 rounded-lg" />
                <SkeletonBar className="h-7 w-7 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ResumesSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      {/* Upload Form Card */}
      <div className="rounded-2xl p-5 paper-sheet space-y-4 h-fit">
        <div className="space-y-1.5">
          <SkeletonBar className="h-5 w-40" />
          <SkeletonBar className="h-3.5 w-full" />
        </div>
        <div className="space-y-1.5">
          <SkeletonBar className="h-3 w-24" />
          <SkeletonBar className="h-9 w-full rounded-xl" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <SkeletonBar className="h-3 w-20" />
            <SkeletonBar className="h-9 w-full rounded-xl" />
          </div>
          <div className="space-y-1.5">
            <SkeletonBar className="h-3 w-20" />
            <SkeletonBar className="h-9 w-full rounded-xl" />
          </div>
        </div>
        <SkeletonBar className="h-16 w-full rounded-xl" />
        <SkeletonBar className="h-20 w-full rounded-xl" />
        <SkeletonBar className="h-10 w-full rounded-xl" />
      </div>

      {/* Resume Cards List */}
      <div className="space-y-3.5">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="rounded-2xl p-5 paper-sheet space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 flex-1">
                <SkeletonBar className="h-10 w-10 shrink-0 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <SkeletonBar className="h-4 w-44" />
                    <SkeletonBar className="h-5 w-12 rounded-md" />
                    <SkeletonBar className="h-5 w-12 rounded-md" />
                  </div>
                  <SkeletonBar className="h-3 w-64 max-w-full" />
                  <SkeletonBar className="h-3 w-52 max-w-full" />
                </div>
              </div>
              <div className="flex gap-1.5">
                <SkeletonBar className="h-8 w-8 rounded-lg" />
                <SkeletonBar className="h-8 w-8 rounded-lg" />
                <SkeletonBar className="h-8 w-8 rounded-lg" />
              </div>
            </div>
            <div className="flex items-center gap-5 border-t border-dashed border-[var(--paper-border)] pt-3">
              <SkeletonBar className="h-3.5 w-32" />
              <SkeletonBar className="h-3.5 w-32" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FollowUpsSkeleton() {
  return (
    <div className="space-y-5">
      {Array.from({ length: 2 }).map((_, sectionIdx) => (
        <div key={sectionIdx} className="space-y-3">
          <div className="flex items-center gap-2">
            <SkeletonBar className="h-5 w-5 rounded" />
            <SkeletonBar className="h-5 w-40" />
          </div>
          {Array.from({ length: 2 }).map((__, cardIdx) => (
            <div
              key={cardIdx}
              className="rounded-2xl p-4 paper-sheet flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <SkeletonBar className="h-4 w-32" />
                  <SkeletonBar className="h-5 w-20 rounded-full" />
                  <SkeletonBar className="h-5 w-16 rounded-md" />
                </div>
                <SkeletonBar className="h-3.5 w-60 max-w-full" />
                <SkeletonBar className="h-3 w-48 max-w-full" />
              </div>
              <div className="flex gap-2">
                <SkeletonBar className="h-8 w-24 rounded-xl" />
                <SkeletonBar className="h-8 w-20 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function CalendarSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <div className="rounded-2xl p-5 paper-sheet space-y-4">
        <div className="flex items-center justify-between">
          <SkeletonBar className="h-5 w-36" />
          <div className="flex gap-1.5">
            <SkeletonBar className="h-8 w-8 rounded-lg" />
            <SkeletonBar className="h-8 w-16 rounded-lg" />
            <SkeletonBar className="h-8 w-8 rounded-lg" />
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: 35 }).map((_, idx) => (
            <SkeletonBar key={idx} className="h-20 rounded-xl" />
          ))}
        </div>
      </div>

      <div className="rounded-2xl p-5 paper-sheet space-y-3">
        <SkeletonBar className="h-5 w-40" />
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-3.5 space-y-2"
          >
            <SkeletonBar className="h-4 w-36" />
            <SkeletonBar className="h-3 w-48" />
          </div>
        ))}
      </div>
    </div>
  );
}

function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="rounded-2xl p-5 paper-sheet space-y-2.5">
            <SkeletonBar className="h-4 w-32" />
            <SkeletonBar className="h-8 w-16" />
            <SkeletonBar className="h-3 w-40 max-w-full" />
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl p-5 paper-sheet space-y-4">
          <SkeletonBar className="h-5 w-44" />
          <SkeletonBar className="h-64 w-full rounded-xl" />
        </div>
        <div className="rounded-2xl p-5 paper-sheet space-y-4">
          <SkeletonBar className="h-5 w-44" />
          <SkeletonBar className="h-64 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

function FitAnalyzerSkeleton() {
  return (
    <div className="rounded-2xl p-5 sm:p-6 paper-sheet">
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <SkeletonBar className="h-5 w-48" />
          <SkeletonBar className="h-10 w-full rounded-xl" />
          <SkeletonBar className="h-52 w-full rounded-xl" />
        </div>
        <div className="rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--paper-border)] pb-4">
            <div className="space-y-2">
              <SkeletonBar className="h-3.5 w-24" />
              <SkeletonBar className="h-9 w-20" />
            </div>
            <div className="space-y-2">
              <SkeletonBar className="h-3.5 w-32" />
              <SkeletonBar className="h-3.5 w-32" />
            </div>
          </div>
          <SkeletonBar className="h-24 w-full rounded-xl" />
          <SkeletonBar className="h-24 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl p-6 paper-sheet space-y-5">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <SkeletonBar className="h-5 w-44" />
            <SkeletonBar className="h-3.5 w-64 max-w-full" />
          </div>
          <SkeletonBar className="h-9 w-28 rounded-xl" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="space-y-1.5">
              <SkeletonBar className="h-3.5 w-28" />
              <SkeletonBar className="h-10 w-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function WorkspaceSkeleton({
  section = "dashboard",
  withShell = false,
}: {
  section?: NavSection;
  withShell?: boolean;
}) {
  const content = (() => {
    switch (section) {
      case "board":
        return <KanbanSkeleton />;
      case "applications":
        return <ApplicationsSkeleton />;
      case "resumes":
        return <ResumesSkeleton />;
      case "followups":
        return <FollowUpsSkeleton />;
      case "calendar":
        return <CalendarSkeleton />;
      case "analytics":
        return <AnalyticsSkeleton />;
      case "fit-analyzer":
        return <FitAnalyzerSkeleton />;
      case "settings":
        return <SettingsSkeleton />;
      case "dashboard":
      default:
        return <DashboardSkeleton />;
    }
  })();

  if (!withShell) {
    return content;
  }

  return (
    <div className="min-h-screen notebook-bg text-[var(--ink-primary)] flex">
      {/* Desktop Sidebar Skeleton matching AppShell */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-[var(--paper-border)] bg-[var(--paper-surface)]/95 p-4 space-y-6">
        <div className="flex items-center gap-2.5 px-2 py-1">
          <SkeletonBar className="h-9 w-9 rounded-xl" />
          <div className="space-y-1.5">
            <SkeletonBar className="h-4 w-28" />
            <SkeletonBar className="h-3 w-20" />
          </div>
        </div>
        <div className="space-y-1.5">
          {Array.from({ length: 9 }).map((_, idx) => (
            <SkeletonBar key={idx} className="h-9 w-full rounded-xl" />
          ))}
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--paper-border)] bg-[var(--paper-surface)]/90 px-4 sm:px-6">
          <SkeletonBar className="h-5 w-36" />
          <div className="flex items-center gap-2.5">
            <SkeletonBar className="h-9 w-48 hidden sm:block rounded-xl" />
            <SkeletonBar className="h-9 w-24 rounded-xl" />
            <SkeletonBar className="h-9 w-9 rounded-full" />
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 sm:p-6">
          {content}
        </main>
      </div>
    </div>
  );
}
