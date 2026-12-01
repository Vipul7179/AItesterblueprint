"use client";

import React, { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { useJobTracker } from "@/hooks/useJobTracker";
import { getTodayLocalISO } from "@/lib/utils/date";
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

const STATUS_OPTIONS: JobStatus[] = [
  "Wishlist",
  "Applied",
  "Follow-up",
  "Interview",
  "Offer",
  "Rejected",
];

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

  // Optional additional details (collapsed by default)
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

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setShowAdditional(false);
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
      const matchedById = resumes.find((r) => r.id === editingJob.resumeId);
      const matchedByName = !matchedById && editingJob.resumeUsed
        ? resumes.find((r) => r.name === editingJob.resumeUsed)
        : undefined;
      setResumeId(matchedById?.id || matchedByName?.id || "");
      setRecruiterName(editingJob.recruiterName || "");
      setJobDescription(editingJob.jobDescription || "");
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
    }
  }, [open, editingJob]);

  const handleStatusChange = (nextStatus: JobStatus) => {
    setStatus(nextStatus);
    if (nextStatus === "Applied" && !dateApplied) {
      setDateApplied(getTodayLocalISO());
    }
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!companyName.trim()) next.companyName = "Company name is required.";
    if (!jobTitle.trim()) next.jobTitle = "Job title is required.";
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
      } else {
        await addJob({ ...payload, isDemo: false });
      }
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
    "mt-1 w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-2 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-sage)] focus:outline-none";
  const labelClass = "block text-xs font-medium text-[var(--ink-secondary)]";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingJob ? "Edit Job Application" : "Add Job Application"}
      subtitle="Save a new opportunity to your career notebook."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>
              Company Name{" "}
              <span className="text-[var(--accent-terracotta)]">*</span>
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g., Linear"
              className={inputClass}
            />
            {errors.companyName && (
              <p className="mt-1 text-[11px] text-[var(--accent-terracotta)]">
                {errors.companyName}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Job Title{" "}
              <span className="text-[var(--accent-terracotta)]">*</span>
            </label>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g., Senior Frontend Engineer"
              className={inputClass}
            />
            {errors.jobTitle && (
              <p className="mt-1 text-[11px] text-[var(--accent-terracotta)]">
                {errors.jobTitle}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>
              Job URL (LinkedIn or company career page)
            </label>
            <input
              type="url"
              value={jobUrl}
              onChange={(e) => setJobUrl(e.target.value)}
              placeholder="https://..."
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Status</label>
            <select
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
            <label className={labelClass}>Application Date</label>
            <input
              type="date"
              value={dateApplied}
              onChange={(e) => setDateApplied(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Notes</label>
            <textarea
              rows={3}
              value={personalNotes}
              onChange={(e) => setPersonalNotes(e.target.value)}
              placeholder="Optional notes about the role, referral, or next steps..."
              className={inputClass}
            />
          </div>
        </div>

        {/* Optional Additional Details */}
        <div className="border-t border-[var(--paper-border)] pt-3">
          <button
            type="button"
            onClick={() => setShowAdditional((s) => !s)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            {showAdditional ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
            <span>Additional Details (Follow-up, Interview, Salary, Resume)</span>
          </button>

          {showAdditional && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Follow-up Date</label>
                <input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Interview Date</label>
                <input
                  type="date"
                  value={interviewDate}
                  onChange={(e) => setInterviewDate(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Remote / City"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Work Mode</label>
                <select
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
                <label className={labelClass}>Salary Range</label>
                <input
                  type="text"
                  value={salaryRange}
                  onChange={(e) => setSalaryRange(e.target.value)}
                  placeholder="e.g., $140k - $170k"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Priority</label>
                <select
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
                <label className={labelClass}>Resume Used</label>
                {resumes.length === 0 ? (
                  <div className="mt-1 rounded-xl border border-dashed border-[var(--paper-border-strong)] bg-[var(--paper-bg)] px-3 py-2 text-[11px] text-[var(--ink-muted)]">
                    No resume uploaded.{" "}
                    {onOpenResumeLibrary && (
                      <button
                        type="button"
                        onClick={() => {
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
                    value={resumeId}
                    onChange={(e) => setResumeId(e.target.value)}
                    aria-label="Resume Used"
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
                <label className={labelClass}>Recruiter Name</label>
                <input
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
            onClick={onClose}
            className="rounded-xl border border-[var(--paper-border-strong)] px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{saving ? "Saving..." : editingJob ? "Save Changes" : "Save Job"}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
