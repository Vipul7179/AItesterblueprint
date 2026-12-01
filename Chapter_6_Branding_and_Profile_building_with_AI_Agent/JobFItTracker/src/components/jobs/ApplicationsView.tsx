"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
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
  const { jobs, changeJobStatus, deleteJob } = useJobTracker();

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
      {/* Search, Filter & Sort Bar */}
      <div className="rounded-2xl p-4 paper-sheet">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by company or job title..."
              className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] py-2 pl-9 pr-3 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-sage)] focus:outline-none"
            />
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
                <option value="Wishlist">Wishlist</option>
                <option value="Applied">Applied</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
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

            <button
              type="button"
              onClick={onOpenAddJob}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Job</span>
            </button>
          </div>
        </div>
      </div>

      {/* Simple Table */}
      <div className="overflow-hidden rounded-2xl paper-sheet">
        {filteredJobs.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-[var(--ink-primary)]">
              No job applications found
            </p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              {jobs.length === 0
                ? "Click Add Job to save your first opportunity."
                : "Try clearing your search or status filter."}
            </p>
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
                        <option value="Wishlist">Wishlist</option>
                        <option value="Applied">Applied</option>
                        <option value="Follow-up">Follow-up</option>
                        <option value="Interview">Interview</option>
                        <option value="Offer">Offer</option>
                        <option value="Rejected">Rejected</option>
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
