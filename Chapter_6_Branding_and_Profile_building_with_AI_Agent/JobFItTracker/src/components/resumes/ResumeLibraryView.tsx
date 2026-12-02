"use client";

import React, { useState } from "react";
import {
  FileText,
  Upload,
  Trash2,
  Edit3,
  Download,
  Plus,
  Loader2,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";
import { useJobTracker } from "@/hooks/useJobTracker";
import { Modal } from "@/components/ui/Modal";
import { formatRelativeTimestamp } from "@/lib/utils/date";
import type { ResumeEntry } from "@/types";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB limit

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatUploadDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ResumeLibraryView() {
  const {
    resumes,
    jobs,
    isGuest,
    addResume,
    updateResume,
    deleteResume,
    downloadResumeFile,
  } = useJobTracker();

  const [name, setName] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [versionTag, setVersionTag] = useState("v1.0");
  const [notes, setNotes] = useState("");
  const [selectedFileObj, setSelectedFileObj] = useState<File | null>(null);
  const [selectedFile, setSelectedFile] = useState<{
    fileName: string;
    fileType: "pdf" | "docx";
    fileSize: number;
    fileDataUrl?: string;
  } | null>(null);
  const [uploading, setUploading] = useState(false);

  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deletingResume, setDeletingResume] = useState<ResumeEntry | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext !== "pdf" && ext !== "docx") {
      toast.error("Only PDF or DOCX resume files are supported.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast.error("File size exceeds 5MB limit.");
      e.target.value = "";
      return;
    }

    setSelectedFileObj(file);
    if (!name.trim()) {
      setName(file.name.replace(/\.(pdf|docx)$/i, ""));
    }

    if (isGuest) {
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedFile({
          fileName: file.name,
          fileType: ext,
          fileSize: file.size,
          fileDataUrl:
            typeof reader.result === "string" ? reader.result : undefined,
        });
      };
      reader.readAsDataURL(file);
    } else {
      setSelectedFile({
        fileName: file.name,
        fileType: ext,
        fileSize: file.size,
      });
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading) return;
    if (!name.trim()) {
      toast.error("Please enter a resume name.");
      return;
    }
    setUploading(true);
    try {
      await addResume(
        {
          name: name.trim(),
          fileName: selectedFile?.fileName,
          fileType: selectedFile?.fileType || "manual",
          fileSize: selectedFile?.fileSize,
          fileDataUrl: selectedFile?.fileDataUrl,
          versionTag: versionTag.trim() || "v1.0",
          targetRole: targetRole.trim() || undefined,
          notes: notes.trim() || undefined,
          isDemo: false,
        },
        selectedFileObj
      );
      setName("");
      setTargetRole("");
      setVersionTag("v1.0");
      setNotes("");
      setSelectedFile(null);
      setSelectedFileObj(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to upload resume."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleRename = async (id: string) => {
    if (!renameValue.trim()) {
      toast.error("Resume name cannot be empty.");
      return;
    }
    try {
      await updateResume(id, { name: renameValue.trim() });
      setRenamingId(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to rename resume."
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingResume || deleting) return;
    setDeleting(true);
    try {
      await deleteResume(deletingResume.id);
      setDeletingResume(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete resume."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      {/* Upload / Create Resume Form */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl p-5 paper-sheet space-y-4 h-fit"
      >
        <div>
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            Add Resume Version
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            {isGuest
              ? "Guest resumes are stored locally in this browser."
              : "PDF and DOCX files are stored privately in your Supabase account and accessed via signed URLs."}
          </p>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--ink-secondary)]">
            Resume Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Frontend_Architect_v4"
            className="mt-1 w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-2 text-xs text-[var(--ink-primary)]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)]">
              Target Role
            </label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="Senior Frontend"
              className="mt-1 w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-2 text-xs text-[var(--ink-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)]">
              Version Tag
            </label>
            <input
              type="text"
              value={versionTag}
              onChange={(e) => setVersionTag(e.target.value)}
              placeholder="v1.0"
              className="mt-1 w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-2 text-xs text-[var(--ink-primary)]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--ink-secondary)]">
            Upload PDF or DOCX (Max 5MB)
          </label>
          <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--paper-border-strong)] bg-[var(--paper-bg)] px-4 py-4 text-xs text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)]">
            <Upload className="h-4 w-4 text-[var(--accent-sage)]" />
            <span className="truncate">
              {selectedFile
                ? `${selectedFile.fileName} (${formatFileSize(
                    selectedFile.fileSize
                  )})`
                : "Choose .pdf or .docx file"}
            </span>
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--ink-secondary)]">
            Notes
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Key highlights or tailored focus..."
            className="mt-1 w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-2.5 text-xs text-[var(--ink-primary)]"
          />
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-4 py-2.5 text-xs font-semibold text-white hover:brightness-105 disabled:opacity-60"
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Uploading Resume...</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              <span>Save to Resume Library</span>
            </>
          )}
        </button>
      </form>

      {/* Resume List */}
      <div className="space-y-3">
        {resumes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl p-10 text-center paper-sheet paper-ruled">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-bg)] text-[var(--accent-brown)]">
              <FileText className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-semibold text-[var(--ink-primary)]">
              Your Resume Library is empty
            </p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--ink-muted)]">
              Upload your PDF or DOCX resume versions using the form on the left
              to attach them to job applications and compare interview rates.
            </p>
          </div>
        ) : (
          resumes.map((res) => {
            const linkedJobs = jobs.filter(
              (j) => j.resumeId === res.id || j.resumeUsed === res.name
            );
            const interviewCount = linkedJobs.filter(
              (j) =>
                j.status === "Interview" ||
                j.status === "Offer" ||
                Boolean(j.interviewDate)
            ).length;

            return (
              <div
                key={res.id}
                className="rounded-2xl p-4 paper-sheet paper-card-hover"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-brown-soft)] text-[var(--accent-brown)]">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      {renamingId === res.id ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            className="rounded-lg border border-[var(--paper-border)] bg-[var(--paper-bg)] px-2.5 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleRename(res.id)}
                            className="rounded-lg bg-[var(--accent-sage)] px-2.5 py-1 text-xs font-semibold text-white"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setRenamingId(null)}
                            className="rounded-lg px-2 py-1 text-xs text-[var(--ink-muted)]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                            {res.name}
                          </h3>
                          <span className="rounded bg-[var(--accent-sage-soft)] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[var(--accent-sage)]">
                            {res.fileType}
                          </span>
                          {res.versionTag && (
                            <span className="font-mono-num rounded bg-[var(--paper-surface-muted)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--ink-secondary)]">
                              {res.versionTag}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ink-muted)]">
                        {res.targetRole && <span>{res.targetRole}</span>}
                        {res.fileName && (
                          <span className="truncate max-w-[200px]">
                            {res.fileName}
                          </span>
                        )}
                        <span className="font-mono-num">
                          {formatFileSize(res.fileSize)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono-num">
                          <Calendar className="h-3 w-3" />
                          {formatUploadDate(res.createdAt)} (
                          {formatRelativeTimestamp(res.createdAt)})
                        </span>
                      </div>

                      {res.notes && (
                        <p className="mt-1.5 text-xs text-[var(--ink-secondary)]">
                          {res.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {(res.filePath || res.fileDataUrl) && (
                      <button
                        type="button"
                        onClick={() => downloadResumeFile(res)}
                        title="Download resume"
                        aria-label={`Download ${res.name}`}
                        className="rounded-lg border border-[var(--paper-border)] p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)]"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setRenamingId(res.id);
                        setRenameValue(res.name);
                      }}
                      title="Rename resume"
                      aria-label={`Rename ${res.name}`}
                      className="rounded-lg border border-[var(--paper-border)] p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--paper-surface-muted)]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingResume(res)}
                      title="Delete resume"
                      aria-label={`Delete ${res.name}`}
                      className="rounded-lg border border-[var(--accent-terracotta)]/30 p-1.5 text-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-soft)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Performance bar */}
                <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-dashed border-[var(--paper-border)] pt-2.5 text-[11px] text-[var(--ink-secondary)]">
                  <span>
                    Used in{" "}
                    <strong className="font-mono-num text-[var(--ink-primary)]">
                      {linkedJobs.length}
                    </strong>{" "}
                    application(s)
                  </span>
                  <span>
                    Interviews earned:{" "}
                    <strong className="font-mono-num text-[var(--accent-sage)]">
                      {interviewCount}
                    </strong>
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deletingResume)}
        onClose={() => setDeletingResume(null)}
        title="Delete Resume?"
        subtitle="Existing job applications will remain intact with their resume link cleared."
        maxWidthClass="max-w-sm"
      >
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
            Are you sure you want to permanently remove{" "}
            <strong className="text-[var(--ink-primary)]">
              {deletingResume?.name}
            </strong>{" "}
            from your Resume Library?
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeletingResume(null)}
              className="rounded-xl border border-[var(--paper-border-strong)] px-3.5 py-2 text-xs font-medium text-[var(--ink-secondary)]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={handleConfirmDelete}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-terracotta)] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Delete Resume</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
