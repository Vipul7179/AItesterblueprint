"use client";

import React, { useMemo, useState } from "react";
import {
  FileText,
  CheckCircle2,
  AlertCircle,
  Info,
  Lightbulb,
} from "lucide-react";
import { useJobTracker } from "@/hooks/useJobTracker";
import { analyzeJobFit } from "@/lib/utils/fitAnalyzer";

export function FitAnalyzerView() {
  const { jobs, settings, updateSettings } = useJobTracker();
  const [selectedJobId, setSelectedJobId] = useState("");
  const [jdText, setJdText] = useState("");
  const [customSkills, setCustomSkills] = useState(
    settings.skillsProfile.join(", ")
  );

  const handleLoadFromJob = (jobId: string) => {
    setSelectedJobId(jobId);
    const job = jobs.find((j) => j.id === jobId);
    if (job) {
      setJdText(
        job.jobDescription ||
          `${job.jobTitle} at ${job.companyName}. Required skills: ${job.skillsRequired.join(
            ", "
          )}.`
      );
    }
  };

  const activeSkills = useMemo(
    () =>
      customSkills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [customSkills]
  );

  const result = useMemo(
    () => analyzeJobFit(jdText, activeSkills, settings.experienceYears),
    [jdText, activeSkills, settings.experienceYears]
  );

  const saveSkillsToProfile = () => {
    updateSettings({ skillsProfile: activeSkills });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl p-5 paper-sheet">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--ink-primary)]">
              Transparent Keyword-Based Job Fit Analyzer
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              Compare any job description against your skills profile using
              deterministic browser-side matching (no external AI calls).
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--paper-border)] bg-[var(--paper-surface-muted)] px-3 py-1 text-[11px] font-medium text-[var(--ink-secondary)]">
            <Info className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
            Local Deterministic Engine
          </span>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                Load from Saved Application (Optional)
              </label>
              <select
                value={selectedJobId}
                onChange={(e) => handleLoadFromJob(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-2 text-xs text-[var(--ink-primary)]"
              >
                <option value="">-- Select a tracked job --</option>
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.companyName} — {j.jobTitle}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                Your Skills Profile (comma-separated)
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  value={customSkills}
                  onChange={(e) => setCustomSkills(e.target.value)}
                  placeholder="TypeScript, React, Playwright, Node.js..."
                  className="flex-1 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-2 text-xs text-[var(--ink-primary)]"
                />
                <button
                  type="button"
                  onClick={saveSkillsToProfile}
                  className="shrink-0 rounded-xl border border-[var(--paper-border-strong)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-surface-muted)]"
                >
                  Save Profile
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                Paste Job Description
              </label>
              <textarea
                rows={10}
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder="Paste the full job description here including Requirements, Preferred/Nice-to-have skills, and Experience..."
                className="mt-1 w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-3 text-xs leading-relaxed text-[var(--ink-primary)] focus:border-[var(--accent-sage)] focus:outline-none"
              />
            </div>
          </div>

          {/* Analysis Results */}
          <div className="space-y-4 rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-5">
            <div className="flex items-center justify-between border-b border-[var(--paper-border)] pb-4">
              <div>
                <div className="text-xs font-medium text-[var(--ink-muted)]">
                  Job Fit Score
                </div>
                <div className="font-mono-num mt-1 text-4xl font-bold text-[var(--accent-sage)]">
                  {result.score}
                  <span className="text-base font-normal text-[var(--ink-muted)]">
                    /100
                  </span>
                </div>
              </div>
              <div className="text-right text-[11px] text-[var(--ink-secondary)] space-y-0.5">
                <div>
                  Required Skills:{" "}
                  <span className="font-mono-num font-semibold">
                    {result.breakdown.requiredScore}/{result.breakdown.requiredWeight}
                  </span>
                </div>
                <div>
                  Preferred Skills:{" "}
                  <span className="font-mono-num font-semibold">
                    {result.breakdown.preferredScore}/{result.breakdown.preferredWeight}
                  </span>
                </div>
                <div>
                  Experience Fit:{" "}
                  <span className="font-mono-num font-semibold">
                    {result.breakdown.keywordScore}/{result.breakdown.keywordWeight}
                  </span>
                </div>
              </div>
            </div>

            {jdText.trim().length < 20 ? (
              <div className="py-12 text-center text-xs text-[var(--ink-muted)]">
                <FileText className="mx-auto h-6 w-6 text-[var(--accent-sage)]/60 mb-2" />
                Paste a job description on the left to compute your match score
                and skill gap analysis.
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex items-center gap-1.5 font-semibold text-[var(--accent-sage)]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Matching Skills ({result.matchingSkills.length})</span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {result.matchingSkills.length === 0 ? (
                      <span className="text-[var(--ink-muted)]">No direct required skill matches found.</span>
                    ) : (
                      result.matchingSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-[var(--accent-sage-soft)] px-2 py-0.5 font-medium text-[var(--accent-sage)]"
                        >
                          {s}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 font-semibold text-[var(--accent-terracotta)]">
                    <AlertCircle className="h-3.5 w-3.5" />
                    <span>Missing Required Skills ({result.missingSkills.length})</span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {result.missingSkills.length === 0 ? (
                      <span className="text-[var(--ink-muted)]">None detected!</span>
                    ) : (
                      result.missingSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-[var(--accent-terracotta-soft)] px-2 py-0.5 font-medium text-[var(--accent-terracotta)]"
                        >
                          {s}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {result.experienceRequirements.length > 0 && (
                  <div>
                    <div className="font-semibold text-[var(--ink-primary)]">
                      Experience Requirements Detected
                    </div>
                    <ul className="mt-1 list-disc pl-4 space-y-0.5 text-[var(--ink-secondary)]">
                      {result.experienceRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.suggestions.length > 0 && (
                  <div className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3">
                    <div className="flex items-center gap-1.5 font-semibold text-[var(--accent-brown)]">
                      <Lightbulb className="h-3.5 w-3.5" />
                      <span>Suggestions to Improve Match</span>
                    </div>
                    <ul className="mt-1.5 space-y-1 text-[var(--ink-secondary)]">
                      {result.suggestions.map((sug, idx) => (
                        <li key={idx}>• {sug}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
