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
import {
  ExternalLink,
  Calendar,
  Plus,
  BellRing,
  Edit3,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { useJobTracker } from "@/hooks/useJobTracker";
import {
  StatusBadge,
  STATUS_STYLES,
  CUSTOM_STATUS_STYLE,
} from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { formatShortDate } from "@/lib/utils/date";
import type { JobApplication, KanbanColumnConfig } from "@/types";
import { cn } from "@/lib/utils/cn";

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
        "group cursor-grab active:cursor-grabbing rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)] p-4 shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent-sage)]/55 hover:shadow-md",
        isDragging && !isOverlay && "opacity-30 scale-[0.98]",
        isOverlay &&
          "scale-[1.03] rotate-[1.5deg] shadow-2xl ring-2 ring-[var(--accent-sage)]/45"
      )}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--paper-border)] bg-[var(--paper-bg)] text-[13px] font-bold text-[var(--accent-brown)]">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-[15px] font-semibold leading-snug text-[var(--ink-primary)] break-words">
              {job.companyName}
            </div>
            <div className="mt-0.5 text-[14px] font-normal leading-snug text-[var(--ink-secondary)] line-clamp-2">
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
            <ExternalLink className="h-4 w-4" />
          </a>
        )}
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[var(--paper-border)] pt-3 text-[13px]">
        <StatusBadge status={job.status} className="text-xs px-2.5 py-0.5" />

        <div className="flex items-center gap-2 text-[13px] text-[var(--ink-muted)]">
          {job.followUpDate && !job.followUpCompleted && (
            <span
              title={`Follow-up: ${formatShortDate(job.followUpDate)}`}
              className="inline-flex items-center gap-1 rounded bg-[var(--accent-brown-soft)] px-2 py-0.5 text-[12px] font-medium text-[var(--accent-brown)]"
            >
              <BellRing className="h-3 w-3" />
              {formatShortDate(job.followUpDate)}
            </span>
          )}
          {job.dateApplied && (
            <span className="font-mono-num inline-flex items-center gap-1 text-[13px]">
              <Calendar className="h-3.5 w-3.5" />
              {formatShortDate(job.dateApplied)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function KanbanColumn({
  column,
  index,
  totalColumns,
  jobs,
  onSelectJob,
  onMoveLeft,
  onMoveRight,
  onRequestRename,
  onRequestDelete,
}: {
  column: KanbanColumnConfig;
  index: number;
  totalColumns: number;
  jobs: JobApplication[];
  onSelectJob: (job: JobApplication) => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onRequestRename: (col: KanbanColumnConfig) => void;
  onRequestDelete: (col: KanbanColumnConfig) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.title });
  const style = STATUS_STYLES[column.title] || CUSTOM_STATUS_STYLE;

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex h-[calc(100vh-14.5rem)] min-h-[460px] w-[285px] sm:w-[304px] shrink-0 flex-col rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)]/80 transition-all duration-150",
        isOver &&
          "border-[var(--accent-sage)] bg-[var(--accent-sage-soft)]/40 ring-2 ring-[var(--accent-sage)]/30"
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--paper-border)] px-3.5 py-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", style.dot)} />
          <span className="truncate text-[15px] sm:text-base font-semibold text-[var(--ink-primary)]">
            {column.title}
          </span>
          <span className="font-mono-num shrink-0 rounded-full border border-[var(--paper-border)] bg-[var(--paper-surface)] px-2.5 py-0.5 text-[13px] sm:text-sm font-semibold text-[var(--ink-secondary)]">
            {jobs.length}
          </span>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            disabled={index === 0}
            onClick={onMoveLeft}
            aria-label={`Move ${column.title} left`}
            title="Move column left"
            className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)] disabled:opacity-30"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={index === totalColumns - 1}
            onClick={onMoveRight}
            aria-label={`Move ${column.title} right`}
            title="Move column right"
            className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)] disabled:opacity-30"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          {!column.isDefault && (
            <>
              <button
                type="button"
                onClick={() => onRequestRename(column)}
                aria-label={`Rename ${column.title}`}
                title="Rename column"
                className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)]"
              >
                <Edit3 className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => onRequestDelete(column)}
                aria-label={`Delete ${column.title}`}
                title="Delete column"
                className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--accent-terracotta-soft)] hover:text-[var(--accent-terracotta)]"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {jobs.length === 0 ? (
          <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-[var(--paper-border-strong)] p-4 text-center text-sm text-[var(--ink-muted)]">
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
  const {
    jobs,
    columns,
    changeJobStatus,
    addColumn,
    renameColumn,
    reorderColumns,
    deleteColumn,
  } = useJobTracker();
  const [activeJob, setActiveJob] = useState<JobApplication | null>(null);

  // Add / Rename / Delete column modal states
  const [addColOpen, setAddColOpen] = useState(false);
  const [newColName, setNewColName] = useState("");
  const [colSaving, setColSaving] = useState(false);

  const [renamingCol, setRenamingCol] = useState<KanbanColumnConfig | null>(
    null
  );
  const [renameValue, setRenameValue] = useState("");

  const [deletingCol, setDeletingCol] = useState<KanbanColumnConfig | null>(
    null
  );
  const [moveTargetTitle, setMoveTargetTitle] = useState("Wishlist");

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
    const targetStatus = String(over.id);
    if (columns.some((c) => c.title === targetStatus)) {
      changeJobStatus(jobId, targetStatus);
    }
  };

  const handleSwapColumn = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= columns.length) return;
    const copy = [...columns];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    try {
      await reorderColumns(copy);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not reorder columns."
      );
    }
  };

  const handleCreateColumn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (colSaving) return;
    if (!newColName.trim()) {
      toast.error("Please enter a column name.");
      return;
    }
    setColSaving(true);
    try {
      await addColumn(newColName);
      setNewColName("");
      setAddColOpen(false);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create column."
      );
    } finally {
      setColSaving(false);
    }
  };

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingCol || colSaving) return;
    setColSaving(true);
    try {
      await renameColumn(renamingCol.id, renameValue);
      setRenamingCol(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to rename column."
      );
    } finally {
      setColSaving(false);
    }
  };

  const handleDeleteSubmit = async () => {
    if (!deletingCol || colSaving) return;
    setColSaving(true);
    try {
      await deleteColumn(deletingCol.id, moveTargetTitle);
      setDeletingCol(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete column."
      );
    } finally {
      setColSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[15px] sm:text-base text-[var(--ink-secondary)]">
          Drag cards between stages to update application status immediately.
        </p>
        <div className="flex items-center gap-2">
          {jobs.length === 0 && (
            <button
              type="button"
              onClick={onOpenAddJob}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-4 py-2 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              <span>Add First Job</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setNewColName("");
              setAddColOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] px-3.5 py-2 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--paper-surface-muted)]"
          >
            <Plus className="h-4 w-4 text-[var(--accent-sage)]" />
            <span>Add Column</span>
          </button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {columns.map((col, idx) => (
            <KanbanColumn
              key={col.id}
              column={col}
              index={idx}
              totalColumns={columns.length}
              jobs={filtered.filter((j) => j.status === col.title)}
              onSelectJob={onSelectJob}
              onMoveLeft={() => handleSwapColumn(idx, -1)}
              onMoveRight={() => handleSwapColumn(idx, 1)}
              onRequestRename={(c) => {
                setRenamingCol(c);
                setRenameValue(c.title);
              }}
              onRequestDelete={(c) => {
                setDeletingCol(c);
                const fallback =
                  columns.find((other) => other.id !== c.id)?.title ||
                  "Wishlist";
                setMoveTargetTitle(fallback);
              }}
            />
          ))}

          {/* + Add Column Card after last column */}
          <button
            type="button"
            onClick={() => {
              setNewColName("");
              setAddColOpen(true);
            }}
            className="flex h-[calc(100vh-14.5rem)] min-h-[460px] w-[220px] shrink-0 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--paper-border-strong)] bg-[var(--paper-surface)]/55 p-4 text-center transition hover:border-[var(--accent-sage)] hover:bg-[var(--accent-sage-soft)]/30"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)] text-[var(--accent-sage)] shadow-xs">
              <Plus className="h-5 w-5" />
            </div>
            <span className="text-sm font-semibold text-[var(--ink-primary)]">
              Add Column
            </span>
            <span className="text-[13px] text-[var(--ink-muted)]">
              Create a custom stage
            </span>
          </button>
        </div>

        <DragOverlay>
          {activeJob ? <KanbanCard job={activeJob} isOverlay /> : null}
        </DragOverlay>
      </DndContext>

      {/* Create Column Modal */}
      <Modal
        open={addColOpen}
        onClose={() => setAddColOpen(false)}
        title="Add Custom Column"
        subtitle="Create a new stage on your Job Board."
        maxWidthClass="max-w-sm"
      >
        <form onSubmit={handleCreateColumn} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)]">
              Column Name *
            </label>
            <input
              type="text"
              autoFocus
              value={newColName}
              onChange={(e) => setNewColName(e.target.value)}
              placeholder="e.g., Technical Assessment"
              className="mt-1.5 w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-2 text-xs text-[var(--ink-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddColOpen(false)}
              className="rounded-xl border border-[var(--paper-border-strong)] px-3.5 py-2 text-xs font-medium text-[var(--ink-secondary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={colSaving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              {colSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Create</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Rename Column Modal */}
      <Modal
        open={Boolean(renamingCol)}
        onClose={() => setRenamingCol(null)}
        title="Rename Column"
        maxWidthClass="max-w-sm"
      >
        <form onSubmit={handleRenameSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)]">
              Column Name *
            </label>
            <input
              type="text"
              autoFocus
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-2 text-xs text-[var(--ink-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRenamingCol(null)}
              className="rounded-xl border border-[var(--paper-border-strong)] px-3.5 py-2 text-xs font-medium text-[var(--ink-secondary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={colSaving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              {colSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Save Name</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Column Modal (Move Cards Before Deleting) */}
      <Modal
        open={Boolean(deletingCol)}
        onClose={() => setDeletingCol(null)}
        title={`Delete "${deletingCol?.title}"?`}
        subtitle="Your job cards will be safely moved before removing this column."
        maxWidthClass="max-w-sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)]">
              Move{" "}
              {
                jobs.filter((j) => j.status === deletingCol?.title).length
              }{" "}
              job card(s) to:
            </label>
            <select
              value={moveTargetTitle}
              onChange={(e) => setMoveTargetTitle(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-2 text-xs text-[var(--ink-primary)]"
            >
              {columns
                .filter((c) => c.id !== deletingCol?.id)
                .map((c) => (
                  <option key={c.id} value={c.title}>
                    {c.title}
                  </option>
                ))}
            </select>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeletingCol(null)}
              className="rounded-xl border border-[var(--paper-border-strong)] px-3.5 py-2 text-xs font-medium text-[var(--ink-secondary)]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={colSaving}
              onClick={handleDeleteSubmit}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-terracotta)] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              {colSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Move Cards &amp; Delete</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
