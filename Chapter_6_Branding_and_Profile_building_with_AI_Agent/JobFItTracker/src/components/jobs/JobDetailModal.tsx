"use client";

import React, { useMemo, useState } from "react";
import {
  ExternalLink,
  MapPin,
  Calendar,
  DollarSign,
  FileText,
  User,
  Edit3,
  Copy,
  Trash2,
  CheckCircle2,
  Download,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { PriorityBadge, StatusBadge } from "@/components/ui/Badge";
import { useJobTracker } from "@/hooks/useJobTracker";
import { daysBetweenLocal, formatDisplayDate } from "@/lib/utils/date";
import { analyzeJobFit } from "@/lib/utils/fitAnalyzer";
import type { JobApplication, JobStatus } from "@/types";

interface JobDetailModalProps {
  job: JobApplication | null;
  onClose: () => void;
  onEdit: (job: JobApplication) => void;
}

const STATUSES: JobStatus[] = [
  "Wishlist",
  "Applied",
  "Follow-up",
  "Interview",
  "Offer",
  "Rejected",
];

function safeExternalUrl(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function JobDetailModal({
  job,
  onClose,
  onEdit,
}: JobDetailModalProps) {
  const {
    changeJobStatus,
    deleteJob,
    duplicateJob,
    updateJob,
    settings,
    columns,
    resumes,
    downloadResumeFile,
  } = useJobTracker();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const linkedResume = useMemo(() => {
    if (!job?.resumeId) return null;
    return resumes.find((r) => r.id === job.resumeId) || null;
  }, [job?.resumeId, resumes]);

  const fitResult = useMemo(() => {
    if (!job?.jobDescription) return null;
    return analyzeJobFit(
      job.jobDescription,
      settings.skillsProfile,
      settings.experienceYears
    );
  }, [job?.jobDescription, settings.skillsProfile, settings.experienceYears]);

  if (!job) return null;

  const daysSince = daysBetweenLocal(job.dateApplied || job.dateAdded);
  const safeJobUrl = safeExternalUrl(job.jobUrl);
  const safeLinkedinUrl = safeExternalUrl(job.linkedinUrl);
  const safeWebsiteUrl = safeExternalUrl(job.companyWebsite);
  const safeMeetingUrl = safeExternalUrl(job.meetingLink);

  const handleDelete = async () => {
    await deleteJob(job.id);
    setConfirmDelete(false);
    onClose();
  };

  return (
    <Modal
      open={Boolean(job)}
      onClose={() => {
        setConfirmDelete(false);
        onClose();
      }}
      title={`${job.companyName} — ${job.jobTitle}`}
      subtitle={`Added ${formatDisplayDate(job.dateAdded)}${
        daysSince !== null ? ` • ${daysSince} day(s) ago` : ""
      }`}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-5">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={job.status} />
            <PriorityBadge priority={job.priority} />
            {job.isDemo && (
              <span className="rounded-md bg-[var(--accent-brown-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-brown)]">
                Demo Entry
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Update status"
              value={job.status}
              onChange={(e) =>
                changeJobStatus(job.id, e.target.value as JobStatus)
              }
              className="rounded-lg border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)]"
            >
              {columns.map((c) => (
                <option key={c.id} value={c.title}>
                  Move to: {c.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(job);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--paper-border-strong)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-surface-muted)]"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>

            <button
              type="button"
              onClick={() => duplicateJob(job)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--paper-border-strong)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-surface-muted)]"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Duplicate</span>
            </button>

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent-terracotta)]/30 bg-[var(--accent-terracotta-soft)] px-2.5 py-1.5 text-xs font-medium text-[var(--accent-terracotta)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleDelete}
                  className="rounded-lg bg-[var(--accent-terracotta)] px-2.5 py-1.5 text-xs font-semibold text-white"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-lg px-2 py-1.5 text-xs text-[var(--ink-muted)]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Key Metadata Grid */}
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 text-xs">
          <div className="rounded-xl border border-[var(--paper-border)] p-3">
            <div className="flex items-center gap-1.5 text-[var(--ink-muted)]">
              <MapPin className="h-3.5 w-3.5" />
              <span>Location & Mode</span>
            </div>
            <div className="mt-1 font-medium text-[var(--ink-primary)]">
              {job.location || "Not specified"} • {job.workMode} (
              {job.employmentType})
            </div>
          </div>

          <div className="rounded-xl border border-[var(--paper-border)] p-3">
            <div className="flex items-center gap-1.5 text-[var(--ink-muted)]">
              <DollarSign className="h-3.5 w-3.5" />
              <span>Compensation</span>
            </div>
            <div className="mt-1 font-medium text-[var(--ink-primary)]">
              {job.salaryRange
                ? `${job.salaryRange} (${job.currency || "USD"})`
                : "Not specified"}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--paper-border)] p-3">
            <div className="flex items-center justify-between text-[var(--ink-muted)]">
              <span className="flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" />
                <span>Resume Used</span>
              </span>
              {linkedResume &&
                (linkedResume.filePath || linkedResume.fileDataUrl) && (
                  <button
                    type="button"
                    onClick={() => downloadResumeFile(linkedResume)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-sage)] hover:underline"
                  >
                    <Download className="h-3 w-3" />
                    <span>Download</span>
                  </button>
                )}
            </div>
            <div className="mt-1 font-medium text-[var(--ink-primary)]">
              {linkedResume
                ? linkedResume.name
                : !job.resumeId && job.resumeUsed
                ? job.resumeUsed
                : "None linked"}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--paper-border)] p-3">
            <div className="flex items-center gap-1.5 text-[var(--ink-muted)]">
              <Calendar className="h-3.5 w-3.5" />
              <span>Date Applied</span>
            </div>
            <div className="font-mono-num mt-1 font-medium text-[var(--ink-primary)]">
              {formatDisplayDate(job.dateApplied)}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--paper-border)] p-3">
            <div className="flex items-center justify-between text-[var(--ink-muted)]">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                Follow-up Date
              </span>
              {job.followUpDate && !job.followUpCompleted && (
                <button
                  type="button"
                  onClick={() =>
                    updateJob(
                      job.id,
                      { followUpCompleted: true },
                      `Completed follow-up for ${job.companyName}`
                    )
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-sage)] hover:underline"
                >
                  <CheckCircle2 className="h-3 w-3" />
                  Mark Done
                </button>
              )}
            </div>
            <div className="font-mono-num mt-1 font-medium text-[var(--ink-primary)]">
              {formatDisplayDate(job.followUpDate)}
              {job.followUpCompleted && " (Completed)"}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--paper-border)] p-3">
            <div className="flex items-center gap-1.5 text-[var(--ink-muted)]">
              <User className="h-3.5 w-3.5" />
              <span>Recruiter</span>
            </div>
            <div className="mt-1 font-medium text-[var(--ink-primary)]">
              {job.recruiterName || "Not listed"}
              {job.recruiterEmail && (
                <div className="text-[11px] text-[var(--ink-muted)]">
                  {job.recruiterEmail}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* External Links */}
        {(safeJobUrl || safeLinkedinUrl || safeWebsiteUrl || safeMeetingUrl) && (
          <div className="flex flex-wrap gap-2">
            {safeJobUrl && (
              <a
                href={safeJobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--paper-border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--accent-blue)] hover:bg-[var(--paper-surface-muted)]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Job Posting</span>
              </a>
            )}
            {safeLinkedinUrl && (
              <a
                href={safeLinkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--paper-border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--accent-blue)] hover:bg-[var(--paper-surface-muted)]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>LinkedIn Listing</span>
              </a>
            )}
            {safeWebsiteUrl && (
              <a
                href={safeWebsiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--paper-border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Company Website</span>
              </a>
            )}
            {safeMeetingUrl && (
              <a
                href={safeMeetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-sage-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-sage)]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Join Interview Meeting</span>
              </a>
            )}
          </div>
        )}

        {/* Interview Section */}
        {job.interviewDate && (
          <div className="rounded-xl border border-[var(--accent-sage)]/30 bg-[var(--accent-sage-soft)]/50 p-4 text-xs">
            <div className="font-semibold text-[var(--accent-sage)]">
              Interview Scheduled: {formatDisplayDate(job.interviewDate)}{" "}
              {job.interviewTime ? `at ${job.interviewTime}` : ""}
            </div>
            <div className="mt-1 text-[var(--ink-primary)]">
              {job.interviewRound || job.interviewType || "Interview"}
              {job.interviewerDetails ? ` • With ${job.interviewerDetails}` : ""}
            </div>
            {job.prepNotes && (
              <p className="mt-2 text-[var(--ink-secondary)]">{job.prepNotes}</p>
            )}
          </div>
        )}

        {/* Fit Score Preview */}
        {fitResult && (
          <div className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                <CheckCircle2 className="h-4 w-4 text-[var(--accent-sage)]" />
                <span>Keyword Fit Match (vs. Your Skills Profile)</span>
              </div>
              <span className="font-mono-num text-base font-bold text-[var(--accent-sage)]">
                {fitResult.score}/100
              </span>
            </div>
            {fitResult.matchingSkills.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {fitResult.matchingSkills.map((s) => (
                  <span
                    key={s}
                    className="rounded-md bg-[var(--accent-sage-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-sage)]"
                  >
                    ✓ {s}
                  </span>
                ))}
                {fitResult.missingSkills.slice(0, 5).map((s) => (
                  <span
                    key={s}
                    className="rounded-md bg-[var(--accent-terracotta-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-terracotta)]"
                  >
                    + {s}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Skills & Notes */}
        {job.skillsRequired.length > 0 && (
          <div>
            <div className="text-xs font-semibold text-[var(--ink-secondary)]">
              Required Skills
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {job.skillsRequired.map((s) => (
                <span
                  key={s}
                  className="rounded-lg border border-[var(--paper-border)] bg-[var(--paper-surface-muted)] px-2.5 py-1 text-xs text-[var(--ink-primary)]"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {job.personalNotes && (
          <div>
            <div className="text-xs font-semibold text-[var(--ink-secondary)]">
              Personal Notes
            </div>
            <p className="mt-1 whitespace-pre-wrap rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-3 text-xs leading-relaxed text-[var(--ink-primary)]">
              {job.personalNotes}
            </p>
          </div>
        )}

        {job.jobDescription && (
          <div>
            <div className="text-xs font-semibold text-[var(--ink-secondary)]">
              Job Description
            </div>
            <p className="mt-1 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {job.jobDescription}
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
