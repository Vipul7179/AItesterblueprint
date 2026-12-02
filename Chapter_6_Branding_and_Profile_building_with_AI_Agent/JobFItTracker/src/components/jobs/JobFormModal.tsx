"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { useJobTracker } from "@/hooks/useJobTracker";
import { getTodayLocalISO } from "@/lib/utils/date";
import { cn } from "@/lib/utils/cn";
import type {
  JobApplication,
  JobStatus,
  PriorityLevel,
  WorkMode,
} from "@/types";

interface JobFormModalProps {
  open: boolean;
  onClose: () => void;
  editingJob?: JobApplication | null;
  onOpenResumeLibrary?: () => void;
}

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function JobFormModal({
  open,
  onClose,
  editingJob,
  onOpenResumeLibrary,
}: JobFormModalProps) {
  const { addJob, updateJob, resumes, columns } = useJobTracker();

  // Primary compact fields
  const [companyName, setCompanyName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [dateApplied, setDateApplied] = useState("");
  const [status, setStatus] = useState<JobStatus>("Wishlist");
  const [personalNotes, setPersonalNotes] = useState("");

  // Optional "More Job Details" (collapsed by default unless status/edit warrants)
  const [showAdditional, setShowAdditional] = useState(false);
  const [followUpDate, setFollowUpDate] = useState("");
  const [interviewDate, setInterviewDate] = useState("");
  const [location, setLocation] = useState("");
  const [workMode, setWorkMode] = useState<WorkMode>("Remote");
  const [priority, setPriority] = useState<PriorityLevel>("Medium");
  const [salaryRange, setSalaryRange] = useState("");
  const [resumeId, setResumeId] = useState("");
  const [recruiterName, setRecruiterName] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const resolvedEditingResumeId = useMemo(() => {
    if (!editingJob) return "";
    const matchedById = resumes.find((r) => r.id === editingJob.resumeId);
    const matchedByName =
      !matchedById && editingJob.resumeUsed
        ? resumes.find((r) => r.name === editingJob.resumeUsed)
        : undefined;
    return matchedById?.id || matchedByName?.id || "";
  }, [editingJob, resumes]);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setConfirmDiscard(false);
    if (editingJob) {
      setCompanyName(editingJob.companyName);
      setJobTitle(editingJob.jobTitle);
      setJobUrl(editingJob.jobUrl || editingJob.linkedinUrl || "");
      setDateApplied(editingJob.dateApplied || "");
      setStatus(editingJob.status);
      setPersonalNotes(editingJob.personalNotes || "");

      setFollowUpDate(editingJob.followUpDate || "");
      setInterviewDate(editingJob.interviewDate || "");
      setLocation(editingJob.location || "");
      setWorkMode(editingJob.workMode || "Remote");
      setPriority(editingJob.priority || "Medium");
      setSalaryRange(editingJob.salaryRange || "");
      setResumeId(resolvedEditingResumeId);
      setRecruiterName(editingJob.recruiterName || "");
      setJobDescription(editingJob.jobDescription || "");
      setShowAdditional(
        Boolean(
          editingJob.followUpDate ||
            editingJob.interviewDate ||
            editingJob.location ||
            editingJob.salaryRange ||
            resolvedEditingResumeId ||
            editingJob.recruiterName
        )
      );
    } else {
      setCompanyName("");
      setJobTitle("");
      setJobUrl("");
      setDateApplied(""); // Never prefill Application Date for Wishlist
      setStatus("Wishlist");
      setPersonalNotes("");

      setFollowUpDate("");
      setInterviewDate("");
      setLocation("");
      setWorkMode("Remote");
      setPriority("Medium");
      setSalaryRange("");
      setResumeId("");
      setRecruiterName("");
      setJobDescription("");
      setShowAdditional(false);
    }
  }, [open, editingJob, resolvedEditingResumeId]);

  const isDirty = useMemo(() => {
    if (!open) return false;
    if (editingJob) {
      return (
        companyName !== editingJob.companyName ||
        jobTitle !== editingJob.jobTitle ||
        jobUrl !== (editingJob.jobUrl || editingJob.linkedinUrl || "") ||
        dateApplied !== (editingJob.dateApplied || "") ||
        status !== editingJob.status ||
        personalNotes !== (editingJob.personalNotes || "") ||
        followUpDate !== (editingJob.followUpDate || "") ||
        interviewDate !== (editingJob.interviewDate || "") ||
        location !== (editingJob.location || "") ||
        workMode !== (editingJob.workMode || "Remote") ||
        priority !== (editingJob.priority || "Medium") ||
        salaryRange !== (editingJob.salaryRange || "") ||
        resumeId !== resolvedEditingResumeId ||
        recruiterName !== (editingJob.recruiterName || "")
      );
    }
    return Boolean(
      companyName.trim() ||
        jobTitle.trim() ||
        jobUrl.trim() ||
        dateApplied ||
        status !== "Wishlist" ||
        personalNotes.trim() ||
        followUpDate ||
        interviewDate ||
        location.trim() ||
        salaryRange.trim() ||
        resumeId ||
        recruiterName.trim()
    );
  }, [
    open,
    editingJob,
    companyName,
    jobTitle,
    jobUrl,
    dateApplied,
    status,
    personalNotes,
    followUpDate,
    interviewDate,
    location,
    workMode,
    priority,
    salaryRange,
    resumeId,
    resolvedEditingResumeId,
    recruiterName,
  ]);

  const handleRequestClose = () => {
    if (saving) return;
    if (isDirty && !confirmDiscard) {
      setConfirmDiscard(true);
      return;
    }
    setConfirmDiscard(false);
    onClose();
  };

  const handleStatusChange = (nextStatus: JobStatus) => {
    setStatus(nextStatus);
    if (nextStatus === "Applied" && !dateApplied) {
      setDateApplied(getTodayLocalISO());
    }
    if (nextStatus === "Follow-up" || nextStatus === "Interview") {
      setShowAdditional(true);
    }
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!companyName.trim()) {
      next.companyName = "Company name is required.";
    }
    if (!jobTitle.trim()) {
      next.jobTitle = "Job title is required.";
    }
    const trimmedUrl = jobUrl.trim();
    if (trimmedUrl && !isValidHttpUrl(trimmedUrl)) {
      next.jobUrl =
        "Enter a valid URL starting with https:// or http:// (or leave blank).";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || !validate()) return;
    setSaving(true);
    try {
      const matchedResume = resumes.find((r) => r.id === resumeId);
      const trimmedUrl = jobUrl.trim() || undefined;

      const payload = {
        companyName: companyName.trim(),
        jobTitle: jobTitle.trim(),
        status,
        dateAdded: editingJob?.dateAdded || getTodayLocalISO(),
        dateApplied: dateApplied || undefined,
        jobUrl: trimmedUrl,
        personalNotes: personalNotes.trim() || undefined,
        followUpDate: followUpDate || undefined,
        interviewDate: interviewDate || undefined,
        location: location.trim() || undefined,
        workMode,
        employmentType: editingJob?.employmentType || ("Full-time" as const),
        priority,
        salaryRange: salaryRange.trim() || undefined,
        currency: editingJob?.currency || "USD",
        resumeId: matchedResume?.id || undefined,
        resumeUsed: matchedResume?.name || undefined,
        recruiterName: recruiterName.trim() || undefined,
        jobDescription: jobDescription.trim() || undefined,
        skillsRequired: editingJob?.skillsRequired || [],
      };

      if (editingJob) {
        await updateJob(
          editingJob.id,
          payload,
          `Updated details for ${payload.companyName}`
        );
        toast.success(`Updated ${payload.companyName} — ${payload.jobTitle}.`);
      } else {
        await addJob({ ...payload, isDemo: false });
        toast.success(`Added ${payload.companyName} to ${payload.status}.`);
      }
      setConfirmDiscard(false);
      onClose();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save job application."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-1 w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-2 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition focus:border-[var(--accent-sage)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-sage)]/20";
  const labelClass = "block text-xs font-medium text-[var(--ink-secondary)]";

  return (
    <Modal
      open={open}
      onClose={handleRequestClose}
      title={editingJob ? "Edit Job Application" : "Add Job Application"}
      subtitle="Save a new opportunity to your career notebook."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {confirmDiscard && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[var(--accent-brown)]/35 bg-[var(--accent-brown-soft)] px-3.5 py-2.5 text-xs"
          >
            <div className="flex items-center gap-2 text-[var(--ink-primary)]">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--accent-brown)]" />
              <span className="font-medium">
                You have unsaved changes. Discard them?
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className="rounded-lg border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--paper-surface-muted)]"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDiscard(false);
                  onClose();
                }}
                className="rounded-lg bg-[var(--accent-terracotta)] px-2.5 py-1 text-[11px] font-semibold text-white hover:brightness-105"
              >
                Discard
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="job-company" className={labelClass}>
              Company Name{" "}
              <span className="text-[var(--accent-terracotta)]">*</span>
            </label>
            <input
              id="job-company"
              type="text"
              value={companyName}
              onChange={(e) => {
                setCompanyName(e.target.value);
                if (errors.companyName) {
                  setErrors((prev) => ({ ...prev, companyName: "" }));
                }
              }}
              placeholder="e.g., Linear"
              aria-invalid={Boolean(errors.companyName)}
              className={cn(
                inputClass,
                errors.companyName && "border-[var(--accent-terracotta)]"
              )}
            />
            {errors.companyName && (
              <p className="mt-1 text-[11px] text-[var(--accent-terracotta)]">
                {errors.companyName}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="job-title" className={labelClass}>
              Job Title{" "}
              <span className="text-[var(--accent-terracotta)]">*</span>
            </label>
            <input
              id="job-title"
              type="text"
              value={jobTitle}
              onChange={(e) => {
                setJobTitle(e.target.value);
                if (errors.jobTitle) {
                  setErrors((prev) => ({ ...prev, jobTitle: "" }));
                }
              }}
              placeholder="e.g., Senior Frontend Engineer"
              aria-invalid={Boolean(errors.jobTitle)}
              className={cn(
                inputClass,
                errors.jobTitle && "border-[var(--accent-terracotta)]"
              )}
            />
            {errors.jobTitle && (
              <p className="mt-1 text-[11px] text-[var(--accent-terracotta)]">
                {errors.jobTitle}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="job-url" className={labelClass}>
              Job URL{" "}
              <span className="font-normal text-[var(--ink-muted)]">
                (optional — LinkedIn or company career page)
              </span>
            </label>
            <input
              id="job-url"
              type="url"
              value={jobUrl}
              onChange={(e) => {
                setJobUrl(e.target.value);
                if (errors.jobUrl) {
                  setErrors((prev) => ({ ...prev, jobUrl: "" }));
                }
              }}
              placeholder="https://..."
              aria-invalid={Boolean(errors.jobUrl)}
              className={cn(
                inputClass,
                errors.jobUrl && "border-[var(--accent-terracotta)]"
              )}
            />
            {errors.jobUrl && (
              <p className="mt-1 text-[11px] text-[var(--accent-terracotta)]">
                {errors.jobUrl}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="job-status" className={labelClass}>
              Status
            </label>
            <select
              id="job-status"
              value={status}
              onChange={(e) => handleStatusChange(e.target.value as JobStatus)}
              className={inputClass}
            >
              {columns.map((c) => (
                <option key={c.id} value={c.title}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="job-date-applied" className={labelClass}>
              Application Date{" "}
              {status === "Wishlist" && (
                <span className="font-normal text-[var(--ink-muted)]">
                  (optional)
                </span>
              )}
            </label>
            <input
              id="job-date-applied"
              type="date"
              value={dateApplied}
              onChange={(e) => setDateApplied(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="job-notes" className={labelClass}>
              Notes{" "}
              <span className="font-normal text-[var(--ink-muted)]">
                (optional)
              </span>
            </label>
            <textarea
              id="job-notes"
              rows={2}
              value={personalNotes}
              onChange={(e) => setPersonalNotes(e.target.value)}
              placeholder="Optional notes about the role, referral, or next steps..."
              className={inputClass}
            />
          </div>
        </div>

        {/* Optional More Job Details */}
        <div className="border-t border-[var(--paper-border)] pt-3">
          <button
            type="button"
            onClick={() => setShowAdditional((s) => !s)}
            aria-expanded={showAdditional}
            className="flex w-full items-center justify-between rounded-xl px-1 py-1 text-left text-xs font-medium text-[var(--ink-secondary)] transition hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sage)]"
          >
            <span className="inline-flex items-center gap-1.5">
              {showAdditional ? (
                <ChevronUp className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
              )}
              <span>More Job Details (Optional)</span>
            </span>
            <span className="text-[11px] font-normal text-[var(--ink-muted)]">
              Follow-up, Interview, Salary, Resume, Location
            </span>
          </button>

          {showAdditional && (
            <div className="mt-3 grid gap-3 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)]/50 p-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="job-followup-date" className={labelClass}>
                  Follow-up Date
                </label>
                <input
                  id="job-followup-date"
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className={cn(
                    inputClass,
                    status === "Follow-up" &&
                      "border-[var(--accent-sage)] ring-1 ring-[var(--accent-sage)]/25"
                  )}
                />
              </div>
              <div>
                <label htmlFor="job-interview-date" className={labelClass}>
                  Interview Date
                </label>
                <input
                  id="job-interview-date"
                  type="date"
                  value={interviewDate}
                  onChange={(e) => setInterviewDate(e.target.value)}
                  className={cn(
                    inputClass,
                    status === "Interview" &&
                      "border-[var(--accent-sage)] ring-1 ring-[var(--accent-sage)]/25"
                  )}
                />
              </div>
              <div>
                <label htmlFor="job-location" className={labelClass}>
                  Location
                </label>
                <input
                  id="job-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Remote / City"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="job-work-mode" className={labelClass}>
                  Work Mode
                </label>
                <select
                  id="job-work-mode"
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                  className={inputClass}
                >
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                </select>
              </div>
              <div>
                <label htmlFor="job-salary" className={labelClass}>
                  Salary Range
                </label>
                <input
                  id="job-salary"
                  type="text"
                  value={salaryRange}
                  onChange={(e) => setSalaryRange(e.target.value)}
                  placeholder="e.g., $140k - $170k"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="job-priority" className={labelClass}>
                  Priority
                </label>
                <select
                  id="job-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                  className={inputClass}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
              <div>
                <label htmlFor="job-resume" className={labelClass}>
                  Resume Version
                </label>
                {resumes.length === 0 ? (
                  <div className="mt-1 rounded-xl border border-dashed border-[var(--paper-border-strong)] bg-[var(--paper-bg)] px-3 py-2 text-[11px] text-[var(--ink-muted)]">
                    No resume uploaded.{" "}
                    {onOpenResumeLibrary && (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDiscard(false);
                          onClose();
                          onOpenResumeLibrary();
                        }}
                        className="font-semibold text-[var(--accent-sage)] hover:underline"
                      >
                        Go to Resume Library
                      </button>
                    )}
                  </div>
                ) : (
                  <select
                    id="job-resume"
                    value={resumeId}
                    onChange={(e) => setResumeId(e.target.value)}
                    aria-label="Resume Version"
                    className={inputClass}
                  >
                    <option value="">-- No Resume Selected --</option>
                    {resumes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                        {r.versionTag ? ` (${r.versionTag})` : ""}
                        {r.fileType !== "manual"
                          ? ` • ${r.fileType.toUpperCase()}`
                          : ""}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div>
                <label htmlFor="job-recruiter" className={labelClass}>
                  Recruiter Name
                </label>
                <input
                  id="job-recruiter"
                  type="text"
                  value={recruiterName}
                  onChange={(e) => setRecruiterName(e.target.value)}
                  placeholder="Optional recruiter contact"
                  className={inputClass}
                />
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 border-t border-[var(--paper-border)] pt-4">
          <button
            type="button"
            onClick={handleRequestClose}
            disabled={saving}
            className="rounded-xl border border-[var(--paper-border-strong)] px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>
              {saving ? "Saving..." : editingJob ? "Save Changes" : "Save Job"}
            </span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
