"use client";

import React, { useEffect, useState } from "react";
import {
  Download,
  Upload,
  Trash2,
  Compass,
  Sun,
  Moon,
  ShieldAlert,
  Save,
  Mail,
  Linkedin,
  Globe,
  Github,
  Volume2,
  VolumeX,
  Smartphone,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { useJobTracker } from "@/hooks/useJobTracker";
import { usePwaInstall } from "@/components/pwa/PwaInstallContext";
import { supabaseStorage } from "@/lib/db/supabaseStorage";
import { storage as indexedDbStorage } from "@/lib/db/indexedDb";
import type { WorkMode } from "@/types";

interface SettingsViewProps {
  onRestartTour: () => void;
}

export function SettingsView({ onRestartTour }: SettingsViewProps) {
  const {
    settings,
    isGuest,
    updateSettings,
    refreshAll,
    clearAll,
    hasDemoData,
    removeDemoData,
    soundEnabled,
    setSoundEnabled,
  } = useJobTracker();
  const { isInstalled, openInstallModal } = usePwaInstall();

  const [displayName, setDisplayName] = useState(settings.displayName);
  const [careerTitle, setCareerTitle] = useState(settings.careerTitle);
  const [skillsText, setSkillsText] = useState(
    settings.skillsProfile.join(", ")
  );
  const [experienceYears, setExperienceYears] = useState(
    String(settings.experienceYears)
  );
  const [locationsText, setLocationsText] = useState(
    settings.preferredLocations.join(", ")
  );
  const [preferredWorkMode, setPreferredWorkMode] = useState<WorkMode | "Any">(
    settings.preferredWorkMode
  );
  const [preferredSalaryRange, setPreferredSalaryRange] = useState(
    settings.preferredSalaryRange
  );

  const [importMode, setImportMode] = useState<"merge" | "replace">("merge");
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  useEffect(() => {
    setDisplayName(settings.displayName);
    setCareerTitle(settings.careerTitle);
    setSkillsText(settings.skillsProfile.join(", "));
    setExperienceYears(String(settings.experienceYears));
    setLocationsText(settings.preferredLocations.join(", "));
    setPreferredWorkMode(settings.preferredWorkMode);
    setPreferredSalaryRange(settings.preferredSalaryRange);
  }, [settings]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings({
      displayName: displayName.trim() || "Career Explorer",
      careerTitle: careerTitle.trim() || "Software Engineer",
      skillsProfile: skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      experienceYears: Math.max(0, Number(experienceYears) || 0),
      preferredLocations: locationsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      preferredWorkMode,
      preferredSalaryRange: preferredSalaryRange.trim(),
    });
    toast.success("Profile preferences saved");
  };

  const handleExport = async () => {
    try {
      const backup = isGuest
        ? await indexedDbStorage.exportBackup()
        : await supabaseStorage.exportBackup();
      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `jobfittracker-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("JSON backup exported");
    } catch {
      toast.error("Failed to export backup");
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const res = isGuest
          ? await indexedDbStorage.importBackup(parsed, importMode)
          : await supabaseStorage.importBackup(parsed, importMode);
        await refreshAll();
        toast.success(
          `Imported ${res.jobsImported} job(s) (${importMode}).`
        );
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Invalid JSON backup file."
        );
      } finally {
        e.target.value = "";
      }
    };
    reader.readAsText(file);
  };

  const inputClass =
    "mt-1 w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-2 text-xs text-[var(--ink-primary)] focus:border-[var(--accent-sage)] focus:outline-none";

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Storage Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-[var(--accent-brown)]/30 bg-[var(--accent-brown-soft)] p-4 text-xs text-[var(--ink-primary)]">
        <ShieldAlert className="h-4 w-4 shrink-0 text-[var(--accent-brown)] mt-0.5" />
        <div>
          {isGuest ? (
            <>
              <span className="font-semibold">Guest Mode Local Storage:</span>{" "}
              Your data is saved locally on this browser and device only and is
              not synced across devices. Clearing browser data or switching
              devices may result in losing guest data.
            </>
          ) : (
            <>
              <span className="font-semibold">Cloud Sync &amp; Backup:</span>{" "}
              Your applications and custom columns are saved to your Supabase
              account. You can also export a portable JSON backup anytime.
            </>
          )}
        </div>
      </div>

      {/* Profile & Preferences */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl p-5 sm:p-6 paper-sheet space-y-4"
      >
        <div className="flex items-center justify-between border-b border-[var(--paper-border)] pb-3">
          <div>
            <h2 className="text-base font-bold text-[var(--ink-primary)]">
              Personal Career Profile
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Used for greetings and your Smart Job Fit Analyzer baseline
            </p>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-4 py-2 text-xs font-semibold text-white hover:brightness-105"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Profile</span>
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)]">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)]">
              Career Title
            </label>
            <input
              type="text"
              value={careerTitle}
              onChange={(e) => setCareerTitle(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[var(--ink-secondary)]">
              Skills Profile (comma-separated)
            </label>
            <input
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)]">
              Years of Experience
            </label>
            <input
              type="number"
              min={0}
              max={50}
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)]">
              Preferred Work Mode
            </label>
            <select
              value={preferredWorkMode}
              onChange={(e) =>
                setPreferredWorkMode(e.target.value as WorkMode | "Any")
              }
              className={inputClass}
            >
              <option value="Any">Any</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)]">
              Preferred Locations (comma-separated)
            </label>
            <input
              type="text"
              value={locationsText}
              onChange={(e) => setLocationsText(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)]">
              Preferred Salary Range
            </label>
            <input
              type="text"
              value={preferredSalaryRange}
              onChange={(e) => setPreferredSalaryRange(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </form>

      {/* Appearance & Onboarding */}
      <div className="pt-1">
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          Appearance &amp; Experience
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl p-5 paper-sheet space-y-3">
          <h3 className="text-sm font-bold text-[var(--ink-primary)]">
            Notebook Theme
          </h3>
          <p className="text-xs text-[var(--ink-muted)]">
            Choose between warm cream paper or dark-ink paper mode.
          </p>
          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => updateSettings({ theme: "light" })}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold ${
                settings.theme === "light"
                  ? "border-[var(--accent-sage)] bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]"
                  : "border-[var(--paper-border)] text-[var(--ink-secondary)]"
              }`}
            >
              <Sun className="h-4 w-4" />
              <span>Cream Paper</span>
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ theme: "dark" })}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold ${
                settings.theme === "dark"
                  ? "border-[var(--accent-sage)] bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]"
                  : "border-[var(--paper-border)] text-[var(--ink-secondary)]"
              }`}
            >
              <Moon className="h-4 w-4" />
              <span>Dark Ink</span>
            </button>
          </div>

          <div className="border-t border-[var(--paper-border)] pt-3 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-[var(--ink-primary)]">
                Drag-and-Drop Sound Effects
              </div>
              <div className="text-[11px] text-[var(--ink-muted)]">
                Soft wooden tap when moving cards on the Job Board
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={soundEnabled}
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                soundEnabled
                  ? "border-[var(--accent-sage)] bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]"
                  : "border-[var(--paper-border)] text-[var(--ink-muted)]"
              }`}
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Enabled</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  <span>Muted</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="rounded-2xl p-5 paper-sheet space-y-3">
          <h3 className="text-sm font-bold text-[var(--ink-primary)]">
            Guided Onboarding Tour
          </h3>
          <p className="text-xs text-[var(--ink-muted)]">
            Revisit the interactive walkthrough of JobFitTracker&apos;s features.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={onRestartTour}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--paper-border-strong)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--paper-surface-muted)]"
            >
              <Compass className="h-4 w-4 text-[var(--accent-sage)]" />
              <span>Restart Guided Tour</span>
            </button>
            {hasDemoData && (
              <button
                type="button"
                onClick={removeDemoData}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-brown)]/30 bg-[var(--accent-brown-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-brown)]"
              >
                <Trash2 className="h-4 w-4" />
                <span>Remove Demo Data</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* App Installation */}
      <div className="mt-4 rounded-2xl p-5 paper-sheet flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-[var(--accent-sage)]" />
            <h3 className="text-sm font-bold text-[var(--ink-primary)]">
              App Installation
            </h3>
          </div>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            {isInstalled
              ? "JobFitTracker is installed and running in app mode."
              : "Install JobFitTracker on desktop, Android, or iOS for quick home-screen access and a dedicated app window."}
          </p>
        </div>

        {isInstalled ? (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-sage)]/30 bg-[var(--accent-sage-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-sage)]">
            <CheckCircle2 className="h-4 w-4" />
            <span>Installed</span>
          </span>
        ) : (
          <button
            type="button"
            onClick={openInstallModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-105"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Install App</span>
          </button>
        )}
      </div>
      </div>

      {/* Backup, Restore & Reset */}
      <div>
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          Workspace Data &amp; Backups
        </div>
        <div className="rounded-2xl p-5 paper-sheet space-y-4">
        <h3 className="text-sm font-bold text-[var(--ink-primary)]">
          Data Export, Import & Reset
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-4 space-y-3">
            <div className="text-xs font-semibold text-[var(--ink-primary)]">
              Export JSON Backup
            </div>
            <p className="text-[11px] text-[var(--ink-muted)]">
              Download all jobs, resumes, activities, and settings as a portable
              JSON file.
            </p>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-4 py-2 text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Backup (.json)</span>
            </button>
          </div>

          <div className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-4 space-y-3">
            <div className="text-xs font-semibold text-[var(--ink-primary)]">
              Import JSON Backup
            </div>
            <div className="flex items-center gap-3 text-xs">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === "merge"}
                  onChange={() => setImportMode("merge")}
                />
                <span>Merge (skip duplicates)</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === "replace"}
                  onChange={() => setImportMode("replace")}
                />
                <span>Replace all</span>
              </label>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--paper-border-strong)] bg-[var(--paper-surface)] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--paper-surface-muted)]">
              <Upload className="h-3.5 w-3.5" />
              <span>Choose Backup File</span>
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleImport}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div className="border-t border-[var(--paper-border)] pt-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[var(--accent-terracotta)]">
              Danger Zone — Clear All Local Data
            </div>
            <p className="text-[11px] text-[var(--ink-muted)]">
              Permanently erases all applications, resumes, and activity logs.
            </p>
          </div>
          {!confirmClearAll ? (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-terracotta)]/30 bg-[var(--accent-terracotta-soft)] px-4 py-2 text-xs font-semibold text-[var(--accent-terracotta)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear All Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await clearAll();
                  setConfirmClearAll(false);
                }}
                className="rounded-xl bg-[var(--accent-terracotta)] px-4 py-2 text-xs font-semibold text-white"
              >
                Confirm Erase Everything
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="rounded-xl px-3 py-2 text-xs text-[var(--ink-muted)]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
      </div>

      {/* About & Contact */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-4 paper-sheet text-xs text-[var(--ink-muted)]">
        <div>
          <span className="font-semibold text-[var(--ink-primary)]">
            JobFitTracker
          </span>{" "}
          • Built by Vipul Singh
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <a
            href="https://www.linkedin.com/in/vipul-singh-46792a1a4/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Vipul Singh on LinkedIn"
            className="inline-flex items-center gap-1.5 hover:text-[var(--ink-primary)]"
          >
            <Linkedin className="h-3.5 w-3.5" />
            <span>LinkedIn</span>
          </a>
          <a
            href="https://vipulqa.netlify.app/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Vipul Singh Portfolio"
            className="inline-flex items-center gap-1.5 hover:text-[var(--ink-primary)]"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Portfolio</span>
          </a>
          <a
            href="https://github.com/Vipulprof"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Vipul Singh on GitHub"
            className="inline-flex items-center gap-1.5 hover:text-[var(--ink-primary)]"
          >
            <Github className="h-3.5 w-3.5" />
            <span>GitHub</span>
          </a>
          <a
            href="mailto:vipulsingh.prof@gmail.com"
            aria-label="Email Vipul Singh"
            className="inline-flex items-center gap-1.5 hover:text-[var(--ink-primary)]"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Email</span>
          </a>
        </div>
      </div>
    </div>
  );
}
