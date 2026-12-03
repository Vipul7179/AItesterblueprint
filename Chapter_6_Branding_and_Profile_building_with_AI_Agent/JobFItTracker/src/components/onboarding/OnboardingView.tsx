"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { RabbitMascot } from "@/components/assistant/RabbitMascot";
import { useJobTracker } from "@/hooks/useJobTracker";
import type { WorkMode } from "@/types";

export function OnboardingView() {
  const { settings, updateSettings, loadDemoData } = useJobTracker();
  const submittingRef = useRef(false);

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
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (!fullName && settings.displayName) {
      setFullName(settings.displayName);
    }
  }, [settings.displayName, fullName]);

  const isBusy = saving || redirecting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || isBusy) return;
    setErrorMsg(null);

    if (!fullName.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!careerTitle.trim()) {
      setErrorMsg("Please enter your target career title.");
      return;
    }

    submittingRef.current = true;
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

      setRedirecting(true);
      toast.success("Career journal configured. Welcome to JobFitTracker.");
      window.location.assign("/dashboard?tour=1");
    } catch (err) {
      submittingRef.current = false;
      setSaving(false);
      setRedirecting(false);
      const msg =
        err instanceof Error ? err.message : "Failed to save onboarding profile.";
      setErrorMsg(msg);
      toast.error(msg);
    }
  };

  const inputClass =
    "mt-1.5 w-full rounded-lg border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition hover:border-[var(--paper-border-strong)] focus:border-[var(--accent-sage)] focus:bg-[var(--paper-surface)] focus:outline-none";

  const labelClass =
    "block text-xs font-medium tracking-wide text-[var(--ink-secondary)]";

  return (
    <div className="relative flex min-h-screen items-center justify-center notebook-bg px-4 py-10 sm:px-6">
      {isBusy && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex items-center justify-center notebook-bg/95 px-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-sm rounded-2xl p-7 text-center paper-sheet">
            <div className="flex justify-center">
              <BrandLogo size={38} subtitle="your career journal" />
            </div>
            <div className="mt-5 flex justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--paper-border)] bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            </div>
            <p className="mt-4 text-sm font-semibold text-[var(--ink-primary)]">
              Setting up your career workspace...
            </p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Saving your profile preferences
            </p>
          </div>
        </div>
      )}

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
            <div className="flex items-center justify-between gap-4">
              <BrandLogo size={36} subtitle="career journal setup" />
              <RabbitMascot expression="greeting" size={64} interactive />
            </div>

            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-[30px] leading-tight">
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
                disabled={isBusy}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-sage)] px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {isBusy
                    ? "Setting up your workspace..."
                    : "Continue to Dashboard"}
                </span>
                {!isBusy && <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
