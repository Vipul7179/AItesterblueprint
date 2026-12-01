"use client";

import React, { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useDroppable,
  useDraggable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { ExternalLink, Calendar, Plus, BellRing } from "lucide-react";
import { useJobTracker } from "@/hooks/useJobTracker";
import { StatusBadge, STATUS_STYLES } from "@/components/ui/Badge";
import { formatShortDate } from "@/lib/utils/date";
import type { JobApplication, JobStatus } from "@/types";
import { cn } from "@/lib/utils/cn";

const COLUMNS: JobStatus[] = [
  "Wishlist",
  "Applied",
  "Follow-up",
  "Interview",
  "Offer",
  "Rejected",
];

interface KanbanBoardViewProps {
  searchQuery: string;
  onSelectJob: (job: JobApplication) => void;
  onOpenAddJob: () => void;
}

function KanbanCard({
  job,
  onSelect,
  isOverlay = false,
}: {
  job: JobApplication;
  onSelect?: (job: JobApplication) => void;
  isOverlay?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: job.id,
      data: { job },
    });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  const initials = job.companyName.slice(0, 2).toUpperCase();

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={() => {
        if (!isDragging && onSelect) onSelect(job);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" && onSelect) {
          onSelect(job);
        }
      }}
      className={cn(
        "group cursor-grab active:cursor-grabbing rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3.5 shadow-sm transition-all hover:border-[var(--accent-sage)]/50 hover:shadow-md",
        isDragging && !isOverlay && "opacity-35",
        isOverlay && "rotate-1 shadow-xl ring-2 ring-[var(--accent-sage)]/40"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--paper-border)] bg-[var(--paper-bg)] text-xs font-bold text-[var(--accent-brown)]">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="truncate text-xs font-bold text-[var(--ink-primary)]">
              {job.companyName}
            </div>
            <div className="truncate text-[11px] font-medium text-[var(--ink-secondary)]">
              {job.jobTitle}
            </div>
          </div>
        </div>
        {job.jobUrl && (
          <a
            href={job.jobUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label={`Open ${job.companyName} posting`}
            className="shrink-0 rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--paper-surface-muted)] hover:text-[var(--accent-blue)]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-[var(--paper-border)] pt-2.5 text-[10px]">
        <StatusBadge status={job.status} className="text-[10px] px-2 py-0.5" />

        <div className="flex items-center gap-1.5 text-[var(--ink-muted)]">
          {job.followUpDate && !job.followUpCompleted && (
            <span
              title={`Follow-up: ${formatShortDate(job.followUpDate)}`}
              className="inline-flex items-center gap-1 rounded bg-[var(--accent-brown-soft)] px-1.5 py-0.5 font-medium text-[var(--accent-brown)]"
            >
              <BellRing className="h-2.5 w-2.5" />
              {formatShortDate(job.followUpDate)}
            </span>
          )}
          {job.dateApplied && (
            <span className="font-mono-num inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {formatShortDate(job.dateApplied)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function KanbanColumn({
  status,
  jobs,
  onSelectJob,
}: {
  status: JobStatus;
  jobs: JobApplication[];
  onSelectJob: (job: JobApplication) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const style = STATUS_STYLES[status];

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex h-[calc(100vh-14.5rem)] min-h-[460px] w-[285px] shrink-0 flex-col rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)]/80 transition-colors",
        isOver && "border-[var(--accent-sage)] bg-[var(--accent-sage-soft)]/35"
      )}
    >
      <div className="flex items-center justify-between border-b border-[var(--paper-border)] px-3.5 py-3">
        <div className="flex items-center gap-2">
          <span className={cn("h-2 w-2 rounded-full", style.dot)} />
          <span className="text-xs font-bold text-[var(--ink-primary)]">
            {status}
          </span>
        </div>
        <span className="font-mono-num rounded-full border border-[var(--paper-border)] bg-[var(--paper-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
          {jobs.length}
        </span>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto p-2.5">
        {jobs.length === 0 ? (
          <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-[var(--paper-border-strong)] p-3 text-center text-[11px] text-[var(--ink-muted)]">
            Drop job card here
          </div>
        ) : (
          jobs.map((job) => (
            <KanbanCard key={job.id} job={job} onSelect={onSelectJob} />
          ))
        )}
      </div>
    </div>
  );
}

export function KanbanBoardView({
  searchQuery,
  onSelectJob,
  onOpenAddJob,
}: KanbanBoardViewProps) {
  const { jobs, changeJobStatus } = useJobTracker();
  const [activeJob, setActiveJob] = useState<JobApplication | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 5 },
    }),
    useSensor(KeyboardSensor)
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter((j) =>
      [j.companyName, j.jobTitle].join(" ").toLowerCase().includes(q)
    );
  }, [jobs, searchQuery]);

  const handleDragStart = (event: DragStartEvent) => {
    const found = jobs.find((j) => j.id === String(event.active.id));
    setActiveJob(found || null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveJob(null);
    if (!over) return;
    const jobId = String(active.id);
    const targetStatus = String(over.id) as JobStatus;
    if (COLUMNS.includes(targetStatus)) {
      changeJobStatus(jobId, targetStatus);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[var(--ink-secondary)]">
          Drag cards between stages to update application status immediately.
        </p>
        <button
          type="button"
          onClick={onOpenAddJob}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-3.5 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Job</span>
        </button>
      </div>

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {jobs.length === 0 ? (
          <div className="rounded-2xl p-10 text-center paper-sheet">
            <p className="text-sm font-semibold text-[var(--ink-primary)]">
              Your Job Board is empty
            </p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Add your first opportunity to start organizing applications across
              stages.
            </p>
            <button
              type="button"
              onClick={onOpenAddJob}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-4 py-2 text-xs font-semibold text-white hover:brightness-105"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Your First Job</span>
            </button>
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {COLUMNS.map((status) => (
              <KanbanColumn
                key={status}
                status={status}
                jobs={filtered.filter((j) => j.status === status)}
                onSelectJob={onSelectJob}
              />
            ))}
          </div>
        )}

        <DragOverlay>
          {activeJob ? <KanbanCard job={activeJob} isOverlay /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
