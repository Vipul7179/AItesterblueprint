"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  MessageSquare,
  List,
  CalendarDays,
  CalendarPlus,
} from "lucide-react";
import { useJobTracker } from "@/hooks/useJobTracker";
import { StatusBadge } from "@/components/ui/Badge";
import { CalendarView } from "@/components/calendar/CalendarView";
import {
  daysUntilLocal,
  formatDisplayDate,
  formatLocalDateISO,
  parseLocalDate,
} from "@/lib/utils/date";
import type { JobApplication } from "@/types";

interface FollowUpsViewProps {
  onSelectJob: (job: JobApplication) => void;
}

export function FollowUpsView({ onSelectJob }: FollowUpsViewProps) {
  const { jobs, updateJob } = useJobTracker();
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const { overdue, upcoming, completed } = useMemo(() => {
    const o: JobApplication[] = [];
    const u: JobApplication[] = [];
    const c: JobApplication[] = [];

    for (const job of jobs) {
      if (!job.followUpDate) continue;
      if (job.followUpCompleted) {
        c.push(job);
      } else {
        const diff = daysUntilLocal(job.followUpDate) ?? 0;
        if (diff < 0) o.push(job);
        else u.push(job);
      }
    }

    o.sort((a, b) => (a.followUpDate || "").localeCompare(b.followUpDate || ""));
    u.sort((a, b) => (a.followUpDate || "").localeCompare(b.followUpDate || ""));
    c.sort((a, b) => (b.followUpDate || "").localeCompare(a.followUpDate || ""));

    return { overdue: o, upcoming: u, completed: c };
  }, [jobs]);

  const toggleComplete = async (job: JobApplication) => {
    const nextState = !job.followUpCompleted;
    await updateJob(
      job.id,
      { followUpCompleted: nextState },
      nextState
        ? `Completed follow-up for ${job.companyName}`
        : `Reopened follow-up for ${job.companyName}`
    );
  };

  const saveNote = async (job: JobApplication) => {
    await updateJob(job.id, { followUpNotes: noteDraft.trim() });
    setEditingNoteId(null);
  };

  const snoozeFollowUp = async (job: JobApplication, days: number) => {
    const base = parseLocalDate(job.followUpDate) || new Date();
    const today = new Date();
    const anchor = base < today ? today : base;
    const next = new Date(
      anchor.getFullYear(),
      anchor.getMonth(),
      anchor.getDate() + days
    );
    const nextISO = formatLocalDateISO(next);
    await updateJob(
      job.id,
      { followUpDate: nextISO, followUpCompleted: false },
      `Rescheduled follow-up for ${job.companyName} to ${formatDisplayDate(nextISO)}`
    );
  };

  const renderCard = (
    job: JobApplication,
    variant: "overdue" | "upcoming" | "completed"
  ) => {
    const diff = daysUntilLocal(job.followUpDate) ?? 0;
    const isEditing = editingNoteId === job.id;

    return (
      <div
        key={job.id}
        className="rounded-2xl p-4 paper-sheet flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectJob(job)}
              className="text-sm font-bold text-[var(--ink-primary)] hover:text-[var(--accent-sage)] hover:underline"
            >
              {job.companyName}
            </button>
            <StatusBadge status={job.status} />
            {variant === "overdue" && (
              <span className="rounded-md bg-[var(--accent-terracotta-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-terracotta)]">
                {Math.abs(diff)}d overdue
              </span>
            )}
            {variant === "upcoming" && (
              <span className="rounded-md bg-[var(--accent-brown-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-brown)]">
                {diff === 0 ? "Due Today" : `In ${diff}d`}
              </span>
            )}
          </div>

          <div className="text-xs text-[var(--ink-secondary)]">
            {job.jobTitle}
            {job.recruiterName ? ` • Recruiter: ${job.recruiterName}` : ""}
            {job.recruiterEmail ? ` (${job.recruiterEmail})` : ""}
          </div>

          {isEditing ? (
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Add follow-up note..."
                className="flex-1 rounded-lg border border-[var(--paper-border)] bg-[var(--paper-bg)] px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => saveNote(job)}
                className="rounded-lg bg-[var(--accent-sage)] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditingNoteId(null)}
                className="rounded-lg px-2 py-1.5 text-xs text-[var(--ink-muted)]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
              <MessageSquare className="h-3.5 w-3.5 shrink-0" />
              <span>{job.followUpNotes || "No follow-up notes yet."}</span>
              <button
                type="button"
                onClick={() => {
                  setEditingNoteId(job.id);
                  setNoteDraft(job.followUpNotes || "");
                }}
                className="text-[11px] font-medium text-[var(--accent-blue)] hover:underline"
              >
                Edit note
              </button>
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <div className="text-right mr-1">
            <div className="font-mono-num text-xs font-semibold text-[var(--ink-primary)]">
              {formatDisplayDate(job.followUpDate)}
            </div>
          </div>
          {!job.followUpCompleted && (
            <button
              type="button"
              onClick={() => snoozeFollowUp(job, 3)}
              title="Reschedule follow-up +3 days"
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-2.5 py-2 text-xs font-medium text-[var(--ink-secondary)] transition hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)]"
            >
              <CalendarPlus className="h-3.5 w-3.5 text-[var(--accent-brown)]" />
              <span>+3d</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => toggleComplete(job)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
              job.followUpCompleted
                ? "border border-[var(--paper-border-strong)] text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)]"
                : "bg-[var(--accent-sage)] text-white hover:brightness-105"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{job.followUpCompleted ? "Reopen" : "Mark Done"}</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[var(--ink-secondary)]">
          Stay on top of recruiter check-ins and scheduled interviews.
        </p>
        <div className="inline-flex rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)] p-1">
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              viewMode === "list"
                ? "bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>Follow-ups List</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("calendar")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              viewMode === "calendar"
                ? "bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            <span>Calendar View</span>
          </button>
        </div>
      </div>

      {viewMode === "calendar" ? (
        <CalendarView onSelectJob={onSelectJob} />
      ) : (
        <>
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[var(--accent-terracotta)]" />
              <h2 className="text-sm font-bold text-[var(--ink-primary)]">
                Overdue Follow-ups ({overdue.length})
              </h2>
            </div>
            {overdue.length === 0 ? (
              <div className="rounded-2xl p-6 text-center text-xs text-[var(--ink-muted)] paper-sheet">
                You&apos;re all caught up! No overdue follow-ups.
              </div>
            ) : (
              <div className="space-y-2.5">
                {overdue.map((j) => renderCard(j, "overdue"))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[var(--accent-brown)]" />
              <h2 className="text-sm font-bold text-[var(--ink-primary)]">
                Upcoming Follow-ups ({upcoming.length})
              </h2>
            </div>
            {upcoming.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl p-6 text-center paper-sheet">
                <Clock className="h-5 w-5 text-[var(--accent-brown)]/80" />
                <p className="mt-2 text-xs font-semibold text-[var(--ink-primary)]">
                  No upcoming follow-up dates scheduled
                </p>
                <p className="mt-1 max-w-sm text-[11px] text-[var(--ink-muted)]">
                  Set a follow-up date on any job application to keep recruiter
                  outreach on track.
                </p>
                <button
                  type="button"
                  onClick={() => setViewMode("calendar")}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--paper-surface-muted)]"
                >
                  <CalendarDays className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                  <span>View Schedule Calendar</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcoming.map((j) => renderCard(j, "upcoming"))}
              </div>
            )}
          </section>

          {completed.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[var(--accent-sage)]" />
                <h2 className="text-sm font-bold text-[var(--ink-primary)]">
                  Completed Follow-ups ({completed.length})
                </h2>
              </div>
              <div className="space-y-2.5 opacity-80">
                {completed.map((j) => renderCard(j, "completed"))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
