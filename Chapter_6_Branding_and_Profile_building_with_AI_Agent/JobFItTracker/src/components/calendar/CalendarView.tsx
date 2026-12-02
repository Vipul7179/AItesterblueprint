"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalIcon, Video } from "lucide-react";
import { useJobTracker } from "@/hooks/useJobTracker";
import {
  formatDisplayDate,
  formatLocalDateISO,
  getTodayLocalISO,
} from "@/lib/utils/date";
import type { JobApplication } from "@/types";
import { cn } from "@/lib/utils/cn";

interface CalendarViewProps {
  onSelectJob: (job: JobApplication) => void;
}

interface CalendarEvent {
  id: string;
  date: string;
  type: "interview" | "followup";
  job: JobApplication;
  isCompleted: boolean;
  isOverdue: boolean;
}

export function CalendarView({ onSelectJob }: CalendarViewProps) {
  const { jobs } = useJobTracker();
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const todayISO = getTodayLocalISO();
  const [selectedDateISO, setSelectedDateISO] = useState<string>(todayISO);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    const push = (ev: CalendarEvent) => {
      const list = map.get(ev.date) || [];
      list.push(ev);
      map.set(ev.date, list);
    };

    for (const job of jobs) {
      if (job.interviewDate) {
        const done = Boolean(
          job.interviewOutcome && job.interviewOutcome !== "Pending"
        );
        push({
          id: `int-${job.id}`,
          date: job.interviewDate,
          type: "interview",
          job,
          isCompleted: done,
          isOverdue: !done && job.interviewDate < todayISO,
        });
      }
      if (job.followUpDate) {
        const done = Boolean(job.followUpCompleted);
        push({
          id: `fu-${job.id}`,
          date: job.followUpDate,
          type: "followup",
          job,
          isCompleted: done,
          isOverdue: !done && job.followUpDate < todayISO,
        });
      }
    }
    return map;
  }, [jobs, todayISO]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: Array<{ dateISO: string; day: number } | null> = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      dateISO: formatLocalDateISO(new Date(year, month, d)),
      day: d,
    });
  }

  const upcomingInterviews = useMemo(() => {
    return jobs
      .filter((j) => Boolean(j.interviewDate))
      .sort((a, b) =>
        (a.interviewDate || "").localeCompare(b.interviewDate || "")
      );
  }, [jobs]);

  const monthTitle = cursor.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      {/* Monthly Grid */}
      <div className="rounded-2xl p-5 paper-sheet">
        <div className="flex items-center justify-between pb-4">
          <h2 className="text-base font-bold text-[var(--ink-primary)]">
            {monthTitle}
          </h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month - 1, 1))}
              aria-label="Previous month"
              className="rounded-lg border border-[var(--paper-border)] p-1.5 hover:bg-[var(--paper-surface-muted)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                const n = new Date();
                setCursor(new Date(n.getFullYear(), n.getMonth(), 1));
                setSelectedDateISO(todayISO);
              }}
              className="rounded-lg border border-[var(--paper-border)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--paper-surface-muted)]"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month + 1, 1))}
              aria-label="Next month"
              className="rounded-lg border border-[var(--paper-border)] p-1.5 hover:bg-[var(--paper-surface-muted)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[var(--ink-muted)] pb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((cell, idx) => {
            if (!cell) {
              return <div key={`empty-${idx}`} className="h-20 rounded-xl" />;
            }
            const events = eventsByDate.get(cell.dateISO) || [];
            const isToday = cell.dateISO === todayISO;
            const isSelected = cell.dateISO === selectedDateISO;
            return (
              <div
                key={cell.dateISO}
                onClick={() => setSelectedDateISO(cell.dateISO)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedDateISO(cell.dateISO);
                  }
                }}
                className={cn(
                  "flex h-20 cursor-pointer flex-col rounded-xl border p-1.5 text-xs overflow-hidden transition",
                  isSelected
                    ? "border-[var(--accent-sage)] ring-2 ring-[var(--accent-sage)]/30 bg-[var(--accent-sage-soft)]/30"
                    : isToday
                    ? "border-[var(--accent-sage)]/60 bg-[var(--accent-sage-soft)]/20"
                    : "border-[var(--paper-border)] bg-[var(--paper-bg)]/50 hover:border-[var(--paper-border-strong)]"
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "font-mono-num text-[11px] font-semibold",
                      isToday || isSelected
                        ? "text-[var(--accent-sage)]"
                        : "text-[var(--ink-secondary)]"
                    )}
                  >
                    {cell.day}
                  </span>
                  {events.length > 0 && (
                    <span className="font-mono-num text-[10px] text-[var(--ink-muted)]">
                      {events.length}
                    </span>
                  )}
                </div>
                <div className="mt-1 space-y-1 overflow-y-auto">
                  {events.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDateISO(cell.dateISO);
                        onSelectJob(ev.job);
                      }}
                      className={cn(
                        "block w-full truncate rounded px-1.5 py-0.5 text-left text-[10px] font-medium",
                        ev.isCompleted
                          ? "bg-[var(--paper-surface-muted)] text-[var(--ink-muted)] line-through"
                          : ev.isOverdue
                          ? "bg-[var(--accent-terracotta-soft)] text-[var(--accent-terracotta)]"
                          : ev.type === "interview"
                          ? "bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]"
                          : "bg-[var(--accent-brown-soft)] text-[var(--accent-brown)]"
                      )}
                    >
                      {ev.type === "interview" ? "🎯 " : "🔔 "}
                      {ev.job.companyName}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-4 border-t border-[var(--paper-border)] pt-3 text-[11px] text-[var(--ink-muted)]">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-sage)]" />
            Upcoming Interview
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-brown)]" />
            Upcoming Follow-up
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-terracotta)]" />
            Overdue
          </span>
        </div>
      </div>

      {/* Selected-Day Agenda & Upcoming Interview Schedule */}
      <div className="space-y-5">
        <div className="rounded-2xl p-5 paper-sheet">
          <div className="flex items-center justify-between border-b border-[var(--paper-border)] pb-3">
            <div className="flex items-center gap-2">
              <CalIcon className="h-4 w-4 text-[var(--accent-sage)]" />
              <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                Agenda • {formatDisplayDate(selectedDateISO)}
              </h3>
            </div>
            {selectedDateISO === todayISO && (
              <span className="rounded-full bg-[var(--accent-sage-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-sage)]">
                Today
              </span>
            )}
          </div>
          <div className="mt-3 space-y-2">
            {(eventsByDate.get(selectedDateISO) || []).length === 0 ? (
              <p className="py-5 text-center text-xs text-[var(--ink-muted)]">
                No interviews or follow-ups scheduled on this date. Select any
                highlighted day to inspect its agenda.
              </p>
            ) : (
              (eventsByDate.get(selectedDateISO) || []).map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => onSelectJob(ev.job)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)]/70 p-3 text-left transition hover:border-[var(--accent-sage)]"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-[var(--ink-primary)]">
                      {ev.job.companyName} — {ev.job.jobTitle}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
                      {ev.type === "interview"
                        ? `Interview (${
                            ev.job.interviewRound ||
                            ev.job.interviewType ||
                            "Scheduled"
                          })${
                            ev.job.interviewTime
                              ? ` • ${ev.job.interviewTime}`
                              : ""
                          }`
                        : "Recruiter Follow-up"}
                    </div>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                      ev.isCompleted
                        ? "bg-[var(--paper-surface-muted)] text-[var(--ink-muted)]"
                        : ev.isOverdue
                        ? "bg-[var(--accent-terracotta-soft)] text-[var(--accent-terracotta)]"
                        : ev.type === "interview"
                        ? "bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]"
                        : "bg-[var(--accent-brown-soft)] text-[var(--accent-brown)]"
                    )}
                  >
                    {ev.isCompleted
                      ? "Done"
                      : ev.isOverdue
                      ? "Overdue"
                      : ev.type === "interview"
                      ? "Interview"
                      : "Follow-up"}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl p-5 paper-sheet">
          <div className="flex items-center gap-2 border-b border-[var(--paper-border)] pb-3">
            <CalIcon className="h-4 w-4 text-[var(--accent-brown)]" />
            <h3 className="text-sm font-bold text-[var(--ink-primary)]">
              Interview Schedule ({upcomingInterviews.length})
            </h3>
          </div>
          <div className="mt-3 space-y-2.5">
            {upcomingInterviews.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--ink-muted)]">
                No interviews scheduled yet. Add an interview date to any job
                application.
              </p>
            ) : (
              upcomingInterviews.map((job) => (
                <div
                  key={job.id}
                  onClick={() => onSelectJob(job)}
                  className="cursor-pointer rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)]/60 p-3.5 transition hover:border-[var(--accent-sage)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--ink-primary)]">
                      {job.companyName}
                    </span>
                    <span className="font-mono-num text-[11px] font-semibold text-[var(--accent-sage)]">
                      {formatDisplayDate(job.interviewDate)}
                      {job.interviewTime ? ` • ${job.interviewTime}` : ""}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    {job.jobTitle} —{" "}
                    {job.interviewRound || job.interviewType || "Interview"}
                  </div>
                  {job.interviewerDetails && (
                    <div className="mt-1 text-[11px] text-[var(--ink-muted)]">
                      Interviewer: {job.interviewerDetails}
                    </div>
                  )}
                  {job.meetingLink && (
                    <a
                      href={job.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-blue)] hover:underline"
                    >
                      <Video className="h-3 w-3" />
                      <span>Join Meeting Link</span>
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
