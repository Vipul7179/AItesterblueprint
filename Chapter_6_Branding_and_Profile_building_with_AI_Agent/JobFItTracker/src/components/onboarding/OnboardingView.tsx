"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { BookOpen, ArrowRight, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useJobTracker } from "@/hooks/useJobTracker";
import type { WorkMode } from "@/types";

export function OnboardingView() {
  const router = useRouter();
  const { settings, updateSettings, loadDemoData } = useJobTracker();

  const [fullName, setFullName] = useState(settings.displayName || "");
  const [careerTitle, setCareerTitle] = useState(
    settings.careerTitle || "Software Engineer"
  );
  const [experienceLevel, setExperienceLevel] = useState(
    settings.experienceLevel || "Mid-Level"
  );
  const [experienceYears, setExperienceYears] = useState(
    String(settings.experienceYears ?? 3)
  );
  const [skillsText, setSkillsText] = useState(
    settings.skillsProfile.join(", ")
  );
  const [locationsText, setLocationsText] = useState(
    settings.preferredLocations.join(", ")
  );
  const [workMode, setWorkMode] = useState<WorkMode | "Any">(
    settings.preferredWorkMode || "Remote"
  );
  const [withSampleData, setWithSampleData] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setErrorMsg(null);

    if (!fullName.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!careerTitle.trim()) {
      setErrorMsg("Please enter your target career title.");
      return;
    }

    setSaving(true);
    try {
      await updateSettings({
        displayName: fullName.trim(),
        careerTitle: careerTitle.trim(),
        experienceLevel,
        experienceYears: Math.max(0, Number(experienceYears) || 0),
        skillsProfile: skillsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        preferredLocations: locationsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        preferredWorkMode: workMode,
        onboardingCompleted: true,
      });

      if (withSampleData) {
        await loadDemoData();
      }

      if (typeof window !== "undefined") {
        window.localStorage.removeItem("jobfittracker_tour_completed");
      }

      toast.success("Career journal configured. Welcome to JobFitTracker.");
      router.push("/dashboard?tour=1");
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to save onboarding profile.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-1.5 w-full rounded-lg border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition hover:border-[var(--paper-border-strong)] focus:border-[var(--accent-sage)] focus:bg-[var(--paper-surface)] focus:outline-none";

  const labelClass =
    "block text-xs font-medium tracking-wide text-[var(--ink-secondary)]";

  return (
    <div className="flex min-h-screen items-center justify-center notebook-bg px-4 py-10 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl paper-sheet"
      >
        {/* Subtle notebook spine */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-2.5 border-r border-[var(--paper-border)] bg-[var(--paper-surface-muted)]/75" />

        <div className="p-6 pl-8 sm:p-10 sm:pl-12">
          {/* Header */}
          <div className="border-b border-[var(--paper-border)] pb-6">
            <div className="flex items-center gap-2.5 text-xs font-medium text-[var(--accent-sage)]">
              <BookOpen className="h-4 w-4" />
              <span>JobFitTracker • Career Journal Setup</span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-[30px] leading-tight">
              Personalize your workspace
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
              Set up your career profile so your dashboard, filters, and job
              notes reflect your goals. You can update these details anytime in
              Settings.
            </p>
          </div>

          {errorMsg && (
            <div className="mt-5 flex items-start gap-2 rounded-lg border border-[var(--accent-terracotta)]/30 bg-[var(--accent-terracotta-soft)] p-3 text-xs text-[var(--accent-terracotta)]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-7">
            {/* Section 1 */}
            <section className="space-y-4">
              <div className="text-sm font-semibold text-[var(--accent-brown)]">
                1. About You &amp; Target Role
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Full Name <span className="text-[var(--accent-terracotta)]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Alex Mercer"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Target Career Title{" "}
                    <span className="text-[var(--accent-terracotta)]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={careerTitle}
                    onChange={(e) => setCareerTitle(e.target.value)}
                    placeholder="e.g., Senior Frontend Engineer"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Experience Level</label>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className={inputClass}
                  >
                    <option value="Entry / Junior">Entry / Junior</option>
                    <option value="Mid-Level">Mid-Level</option>
                    <option value="Senior">Senior</option>
                    <option value="Staff / Lead">Staff / Lead</option>
                    <option value="Manager / Director">Manager / Director</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Years of Experience</label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            {/* Section 2 */}
            <section className="space-y-4 border-t border-[var(--paper-border)] pt-6">
              <div className="text-sm font-semibold text-[var(--accent-brown)]">
                2. Skills &amp; Search Preferences
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Core Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    placeholder="TypeScript, React, Next.js, Playwright, SQL"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Preferred Locations (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={locationsText}
                    onChange={(e) => setLocationsText(e.target.value)}
                    placeholder="Remote, San Francisco, New York"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Preferred Work Mode</label>
                  <select
                    value={workMode}
                    onChange={(e) =>
                      setWorkMode(e.target.value as WorkMode | "Any")
                    }
                    className={inputClass}
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                    <option value="Any">Any</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Sample Data Option */}
            <label className="flex items-start gap-3 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)]/80 p-3.5 text-xs leading-relaxed text-[var(--ink-secondary)] cursor-pointer transition hover:border-[var(--paper-border-strong)]">
              <input
                type="checkbox"
                checked={withSampleData}
                onChange={(e) => setWithSampleData(e.target.checked)}
                className="mt-0.5 rounded border-[var(--paper-border-strong)] accent-[var(--accent-sage)]"
              />
              <span>
                Populate my notebook with sample job applications so I can
                explore the dashboard and Kanban board right away.
              </span>
            </label>

            {/* Footer Action */}
            <div className="flex items-center justify-end border-t border-[var(--paper-border)] pt-5">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-sage)] px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:brightness-105 disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{saving ? "Saving..." : "Continue to Dashboard"}</span>
                {!saving && <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
