"use client";

import React, { useMemo, useState } from "react";
import {
  Briefcase,
  Filter,
  ArrowUpDown,
  ExternalLink,
  Plus,
  Edit3,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { useJobTracker } from "@/hooks/useJobTracker";
import { formatDisplayDate } from "@/lib/utils/date";
import type { JobApplication, JobStatus } from "@/types";

interface ApplicationsViewProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectJob: (job: JobApplication) => void;
  onEditJob?: (job: JobApplication) => void;
  onOpenAddJob: () => void;
}

type SortOption = "newest" | "oldest";

export function ApplicationsView({
  searchQuery,
  onSearchChange,
  onSelectJob,
  onEditJob,
  onOpenAddJob,
}: ApplicationsViewProps) {
  const { jobs, columns, changeJobStatus, deleteJob } = useJobTracker();

  const [statusFilter, setStatusFilter] = useState<JobStatus | "All">("All");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = jobs.filter((job) => {
      if (q) {
        const haystack = `${job.companyName} ${job.jobTitle}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (statusFilter !== "All" && job.status !== statusFilter) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      const dateA = a.dateApplied || a.dateAdded || "";
      const dateB = b.dateApplied || b.dateAdded || "";
      return sortBy === "oldest"
        ? dateA.localeCompare(dateB)
        : dateB.localeCompare(dateA);
    });
  }, [jobs, searchQuery, statusFilter, sortBy]);

  const hasActiveFilters = Boolean(searchQuery.trim()) || statusFilter !== "All";

  const clearFilters = () => {
    onSearchChange("");
    setStatusFilter("All");
    setSortBy("newest");
  };

  const selectClass =
    "rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)] focus:border-[var(--accent-sage)] focus:outline-none";

  return (
    <div className="space-y-5">
      {/* Compact Filter & Sort Bar (Global Search & Add Job live in top header) */}
      <div className="rounded-2xl px-4 py-3 paper-sheet">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-medium text-[var(--ink-secondary)]">
            Showing{" "}
            <span className="font-mono-num font-semibold text-[var(--ink-primary)]">
              {filteredJobs.length}
            </span>{" "}
            of{" "}
            <span className="font-mono-num font-semibold text-[var(--ink-primary)]">
              {jobs.length}
            </span>{" "}
            applications
            {searchQuery.trim() && (
              <span className="ml-1.5 rounded-md bg-[var(--accent-sage-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-sage)]">
                matching &ldquo;{searchQuery.trim()}&rdquo;
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
              <Filter className="h-3.5 w-3.5" />
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as JobStatus | "All")
                }
                className={selectClass}
              >
                <option value="All">All Statuses</option>
                {columns.map((c) => (
                  <option key={c.id} value={c.title}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
              <ArrowUpDown className="h-3.5 w-3.5" />
              <select
                aria-label="Sort jobs"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className={selectClass}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-soft)]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Applications Table */}
      <div className="overflow-hidden rounded-2xl paper-sheet">
        {filteredJobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center paper-ruled">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] text-[var(--accent-sage)]">
              <Briefcase className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-semibold text-[var(--ink-primary)]">
              {jobs.length === 0
                ? "No applications logged yet"
                : "No matching applications"}
            </p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--ink-muted)]">
              {jobs.length === 0
                ? "Track companies, roles, priorities, and follow-up dates in one structured table."
                : "Adjust your status filter or global search query to see more records."}
            </p>
            <button
              type="button"
              onClick={jobs.length === 0 ? onOpenAddJob : clearFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105"
            >
              {jobs.length === 0 ? (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add First Application</span>
                </>
              ) : (
                <>
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Filters</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--paper-border)] bg-[var(--paper-surface-muted)]/60 text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                  <th className="px-4 py-3 font-semibold">Company</th>
                  <th className="px-4 py-3 font-semibold">Job Title</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Application Date</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--paper-border)]">
                {filteredJobs.map((job) => (
                  <tr
                    key={job.id}
                    onClick={() => onSelectJob(job)}
                    className="cursor-pointer transition hover:bg-[var(--paper-surface-muted)]/50"
                  >
                    <td className="px-4 py-3.5 font-semibold text-[var(--ink-primary)]">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--paper-border)] bg-[var(--paper-bg)] text-[11px] font-bold text-[var(--accent-brown)]">
                          {job.companyName.slice(0, 2).toUpperCase()}
                        </div>
                        <span>{job.companyName}</span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-[var(--ink-secondary)]">
                      {job.jobTitle}
                    </td>

                    <td
                      className="px-4 py-3.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        aria-label={`Status for ${job.companyName}`}
                        value={job.status}
                        onChange={(e) =>
                          changeJobStatus(job.id, e.target.value as JobStatus)
                        }
                        className="rounded-lg border border-[var(--paper-border)] bg-[var(--paper-surface)] px-2 py-1 text-xs font-medium text-[var(--ink-primary)]"
                      >
                        {columns.map((c) => (
                          <option key={c.id} value={c.title}>
                            {c.title}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-4 py-3.5 font-mono-num text-[var(--ink-secondary)]">
                      {job.dateApplied ? formatDisplayDate(job.dateApplied) : "—"}
                    </td>

                    <td
                      className="px-4 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        {job.jobUrl && (
                          <a
                            href={job.jobUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${job.companyName} URL`}
                            title="Open job URL"
                            className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--paper-surface-muted)] hover:text-[var(--accent-blue)]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            onEditJob ? onEditJob(job) : onSelectJob(job)
                          }
                          aria-label={`Edit ${job.companyName}`}
                          title="Edit"
                          className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--paper-surface-muted)] hover:text-[var(--ink-primary)]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>

                        {confirmDeleteId === job.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                deleteJob(job.id);
                                setConfirmDeleteId(null);
                              }}
                              className="rounded-lg bg-[var(--accent-terracotta)] px-2 py-1 text-[11px] font-semibold text-white"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg px-1.5 py-1 text-[11px] text-[var(--ink-muted)]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(job.id)}
                            aria-label={`Delete ${job.companyName}`}
                            title="Delete"
                            className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--accent-terracotta-soft)] hover:text-[var(--accent-terracotta)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
