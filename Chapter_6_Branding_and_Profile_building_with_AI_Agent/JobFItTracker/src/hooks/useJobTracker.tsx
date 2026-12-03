"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { triggerAvatarAnimation } from "@/components/3d_avatars/avatarEvents";
import type { AuthChangeEvent } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  supabaseStorage,
  DEFAULT_USER_SETTINGS,
} from "@/lib/db/supabaseStorage";
import {
  storage as indexedDbStorage,
  DEFAULT_GUEST_COLUMNS,
} from "@/lib/db/indexedDb";
import { createDemoJobs } from "@/lib/db/seedData";
import { initAudioUnlock, playWoodenTapSound } from "@/lib/utils/sound";
import type {
  ActivityLog,
  ActivityType,
  JobApplication,
  JobStatus,
  KanbanColumnConfig,
  ResumeEntry,
  UserSettings,
} from "@/types";
import { getTodayLocalISO } from "@/lib/utils/date";

const SOUND_PREF_KEY = "jobfittracker_sound_enabled";

export interface PendingGuestMigration {
  guestJobs: JobApplication[];
  guestColumns: KanbanColumnConfig[];
  jobsCount: number;
  customColumnsCount: number;
}

interface JobTrackerContextValue {
  jobs: JobApplication[];
  columns: KanbanColumnConfig[];
  resumes: ResumeEntry[];
  activities: ActivityLog[];
  settings: UserSettings;
  isLoading: boolean;
  isGuest: boolean;
  hasDemoData: boolean;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  pendingGuestMigration: PendingGuestMigration | null;
  importGuestDataToAccount: () => Promise<void>;
  skipGuestMigration: () => void;

  addJob: (
    input: Omit<JobApplication, "id" | "updatedAt"> & { id?: string }
  ) => Promise<JobApplication>;
  updateJob: (
    id: string,
    updates: Partial<JobApplication>,
    logReason?: string
  ) => Promise<void>;
  deleteJob: (id: string) => Promise<void>;
  duplicateJob: (job: JobApplication) => Promise<void>;
  changeJobStatus: (id: string, newStatus: JobStatus) => Promise<void>;

  addColumn: (title: string) => Promise<void>;
  renameColumn: (colId: string, newTitle: string) => Promise<void>;
  reorderColumns: (nextOrder: KanbanColumnConfig[]) => Promise<void>;
  deleteColumn: (colId: string, moveToTitle: string) => Promise<void>;

  addResume: (
    resume: Omit<ResumeEntry, "id" | "createdAt" | "updatedAt">,
    file?: File | null
  ) => Promise<ResumeEntry>;
  updateResume: (id: string, updates: Partial<ResumeEntry>) => Promise<void>;
  deleteResume: (id: string) => Promise<void>;
  downloadResumeFile: (resume: ResumeEntry) => Promise<void>;

  updateSettings: (updates: Partial<UserSettings>) => Promise<void>;
  loadDemoData: () => Promise<void>;
  removeDemoData: () => Promise<void>;
  refreshAll: () => Promise<void>;
  clearAll: () => Promise<void>;
  signOut: () => Promise<void>;
}

const JobTrackerContext = createContext<JobTrackerContextValue | null>(null);

function makeLocalId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function clearGuestCookie(): void {
  if (typeof document !== "undefined") {
    document.cookie = "jobfit_guest=; path=/; max-age=0; SameSite=Lax";
  }
  if (typeof window !== "undefined") {
    window.localStorage.removeItem("jobfittracker_guest_mode");
  }
}

export function JobTrackerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [jobs, setJobs] = useState<JobApplication[]>([]);
  const [columns, setColumns] = useState<KanbanColumnConfig[]>(
    DEFAULT_GUEST_COLUMNS
  );
  const [resumes, setResumes] = useState<ResumeEntry[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);
  const [soundEnabled, setSoundEnabledState] = useState(true);
  const [pendingGuestMigration, setPendingGuestMigration] =
    useState<PendingGuestMigration | null>(null);

  const jobsRef = useRef<JobApplication[]>([]);
  jobsRef.current = jobs;
  const columnsRef = useRef<KanbanColumnConfig[]>(DEFAULT_GUEST_COLUMNS);
  columnsRef.current = columns;
  const isGuestRef = useRef(false);
  isGuestRef.current = isGuest;

  const mutationSeqRef = useRef(0);
  const latestStatusMutationRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(SOUND_PREF_KEY);
    if (saved === "false") {
      setSoundEnabledState(false);
    }
  }, []);

  const setSoundEnabled = useCallback((enabled: boolean) => {
    setSoundEnabledState(enabled);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(SOUND_PREF_KEY, String(enabled));
    }
  }, []);

  const refreshAll = useCallback(async () => {
    try {
      let hasAuthenticatedUser = false;
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        hasAuthenticatedUser = Boolean(user);
      }

      if (hasAuthenticatedUser) {
        setIsGuest(false);
        const data = await supabaseStorage.fetchAll();
        setJobs(data.jobs);
        setColumns(data.columns);
        setResumes(data.resumes);
        setActivities(data.activities);
        setSettings(data.settings);

        // Check if there is unmigrated local guest data in IndexedDB
        try {
          const [guestJobs, guestCols] = await Promise.all([
            indexedDbStorage.getAllJobs(),
            indexedDbStorage.getAllColumns(),
          ]);
          const customGuestCols = guestCols.filter((c) => !c.isDefault);
          if (guestJobs.length > 0 || customGuestCols.length > 0) {
            setPendingGuestMigration({
              guestJobs,
              guestColumns: guestCols,
              jobsCount: guestJobs.length,
              customColumnsCount: customGuestCols.length,
            });
          } else {
            clearGuestCookie();
          }
        } catch {
          // Ignore IndexedDB read errors during migration check
        }
      } else {
        setIsGuest(true);
        const [gJobs, gCols, gResumes, gActs, gSettings] = await Promise.all([
          indexedDbStorage.getAllJobs(),
          indexedDbStorage.getAllColumns(),
          indexedDbStorage.getAllResumes(),
          indexedDbStorage.getAllActivities(),
          indexedDbStorage.getSettings(),
        ]);
        setJobs(gJobs);
        setColumns(gCols);
        setResumes(gResumes);
        setActivities(gActs);
        setSettings({
          ...gSettings,
          displayName: gSettings.displayName || "Guest User",
        });
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load your workspace."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
    initAudioUnlock();
  }, [refreshAll]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    let redirected = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event: AuthChangeEvent) => {
      if (event === "SIGNED_OUT" && !isGuestRef.current && !redirected) {
        redirected = true;
        setJobs([]);
        setResumes([]);
        setActivities([]);
        setSettings(DEFAULT_USER_SETTINGS);
        router.replace("/");
        router.refresh();
      } else if (event === "TOKEN_REFRESHED" && !isGuestRef.current) {
        void refreshAll();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [refreshAll, router]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (settings.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [settings.theme]);

  const recordActivity = useCallback(
    async (type: ActivityType, description: string, jobId?: string) => {
      try {
        if (isGuestRef.current) {
          const entry: ActivityLog = {
            id: makeLocalId("act"),
            type,
            jobId,
            description,
            timestamp: new Date().toISOString(),
          };
          await indexedDbStorage.addActivity(entry);
          setActivities((prev) => [entry, ...prev].slice(0, 60));
        } else {
          const entry = await supabaseStorage.addActivity(
            type,
            description,
            jobId
          );
          setActivities((prev) => [entry, ...prev].slice(0, 60));
        }
      } catch {
        // Non-blocking activity log failure
      }
    },
    []
  );

  const importGuestDataToAccount = useCallback(async () => {
    if (!pendingGuestMigration) return;
    const result = await supabaseStorage.migrateGuestData(
      pendingGuestMigration.guestJobs,
      pendingGuestMigration.guestColumns
    );
    await indexedDbStorage.clearAllData();
    clearGuestCookie();
    setPendingGuestMigration(null);
    await refreshAll();
    toast.success(
      `Imported ${result.jobsImported} application(s) and ${result.columnsImported} custom column(s) to your account.`
    );
  }, [pendingGuestMigration, refreshAll]);

  const skipGuestMigration = useCallback(() => {
    clearGuestCookie();
    setPendingGuestMigration(null);
  }, []);

  const addJob = useCallback(
    async (
      input: Omit<JobApplication, "id" | "updatedAt"> & { id?: string }
    ) => {
      let created: JobApplication;
      if (isGuestRef.current) {
        created = {
          ...input,
          id: input.id || makeLocalId("job"),
          dateAdded: input.dateAdded || getTodayLocalISO(),
          updatedAt: new Date().toISOString(),
        };
        await indexedDbStorage.saveJob(created);
      } else {
        created = await supabaseStorage.createJob(input);
      }
      setJobs((prev) => [created, ...prev]);
      await recordActivity(
        "job_added",
        `Added ${created.companyName} — ${created.jobTitle} (${created.status})`,
        created.id
      );
      toast.success(`Saved ${created.companyName} to your workspace`);
      triggerAvatarAnimation("Jump", {
        tipTitle: "Application Saved!",
        tipMessage: `Great job logging ${created.companyName} — ${created.jobTitle}.`,
      });
      return created;
    },
    [recordActivity]
  );

  const updateJob = useCallback(
    async (
      id: string,
      updates: Partial<JobApplication>,
      logReason?: string
    ) => {
      const existing = jobsRef.current.find((j) => j.id === id);
      if (!existing) return;
      const merged: JobApplication = {
        ...existing,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      if (isGuestRef.current) {
        await indexedDbStorage.saveJob(merged);
      } else {
        await supabaseStorage.updateJob(id, updates, merged);
      }
      setJobs((prev) => prev.map((j) => (j.id === id ? merged : j)));

      if (logReason) {
        const actType: ActivityType =
          updates.followUpCompleted && !existing.followUpCompleted
            ? "followup_completed"
            : updates.interviewDate && updates.interviewDate !== existing.interviewDate
            ? "interview_scheduled"
            : updates.status === "Offer" && existing.status !== "Offer"
            ? "offer_received"
            : "job_edited";
        await recordActivity(actType, logReason, id);
      }
      toast.success("Application updated");
    },
    [recordActivity]
  );

  const deleteJob = useCallback(async (id: string) => {
    const existing = jobsRef.current.find((j) => j.id === id);
    if (isGuestRef.current) {
      await indexedDbStorage.deleteJob(id);
    } else {
      await supabaseStorage.deleteJob(id);
    }
    setJobs((prev) => prev.filter((j) => j.id !== id));
    toast.success(
      existing ? `Removed ${existing.companyName}` : "Application deleted"
    );
  }, []);

  const duplicateJob = useCallback(
    async (job: JobApplication) => {
      const { id: _id, updatedAt: _u, ...rest } = job;
      await addJob({
        ...rest,
        jobTitle: `${job.jobTitle} (Copy)`,
        dateAdded: getTodayLocalISO(),
        isDemo: false,
      });
    },
    [addJob]
  );

  const changeJobStatus = useCallback(
    async (id: string, newStatus: JobStatus) => {
      const existing = jobsRef.current.find((j) => j.id === id);
      if (!existing || existing.status === newStatus) return;

      const updates: Partial<JobApplication> = {
        status: newStatus,
        dateApplied:
          newStatus === "Applied" && !existing.dateApplied
            ? getTodayLocalISO()
            : existing.dateApplied,
      };
      const merged: JobApplication = {
        ...existing,
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      const seq = ++mutationSeqRef.current;
      latestStatusMutationRef.current.set(id, seq);

      setJobs((prev) => prev.map((j) => (j.id === id ? merged : j)));

      try {
        if (isGuestRef.current) {
          await indexedDbStorage.saveJob(merged);
        } else {
          await supabaseStorage.updateJob(id, updates, merged);
        }

        if (latestStatusMutationRef.current.get(id) !== seq) {
          return;
        }

        if (soundEnabled) {
          playWoodenTapSound();
        }

        const actType: ActivityType =
          newStatus === "Offer"
            ? "offer_received"
            : newStatus === "Interview"
            ? "interview_scheduled"
            : "status_updated";

        void recordActivity(
          actType,
          `Moved ${merged.companyName} to ${newStatus}`,
          id
        );
        toast.success(`${merged.companyName} → ${newStatus}`);
        if (newStatus === "Offer" || newStatus === "Interview") {
          triggerAvatarAnimation("Jump", {
            tipTitle:
              newStatus === "Offer" ? "Offer Milestone!" : "Interview Unlocked!",
            tipMessage: `${merged.companyName} moved to ${newStatus}. Keep up the momentum!`,
          });
        } else {
          triggerAvatarAnimation("Run", { durationMs: 1100 });
        }
      } catch (err) {
        if (latestStatusMutationRef.current.get(id) === seq) {
          setJobs((prev) => prev.map((j) => (j.id === id ? existing : j)));
          toast.error(
            err instanceof Error
              ? `Failed to move ${existing.companyName}: ${err.message}`
              : `Could not move ${existing.companyName}. Restored previous stage.`
          );
        }
      }
    },
    [recordActivity, soundEnabled]
  );

  // Custom Kanban Column Operations
  const addColumn = useCallback(async (title: string) => {
    const clean = title.trim();
    if (!clean) throw new Error("Column name cannot be empty.");
    const duplicate = columnsRef.current.some(
      (c) => c.title.toLowerCase() === clean.toLowerCase()
    );
    if (duplicate) {
      throw new Error(`A column named "${clean}" already exists.`);
    }

    if (isGuestRef.current) {
      const next: KanbanColumnConfig[] = [
        ...columnsRef.current,
        {
          id: makeLocalId("col"),
          title: clean,
          position: columnsRef.current.length,
          isDefault: false,
        },
      ];
      await indexedDbStorage.saveColumnsBulk(next);
      setColumns(next);
    } else {
      const next = await supabaseStorage.createColumn(clean, columnsRef.current);
      setColumns(next);
    }
    toast.success(`Added column "${clean}"`);
  }, []);

  const renameColumn = useCallback(async (colId: string, newTitle: string) => {
    const clean = newTitle.trim();
    if (!clean) throw new Error("Column name cannot be empty.");
    const target = columnsRef.current.find((c) => c.id === colId);
    if (!target) return;
    if (
      columnsRef.current.some(
        (c) => c.id !== colId && c.title.toLowerCase() === clean.toLowerCase()
      )
    ) {
      throw new Error(`A column named "${clean}" already exists.`);
    }

    const oldTitle = target.title;
    const nextCols = columnsRef.current.map((c) =>
      c.id === colId ? { ...c, title: clean } : c
    );
    setColumns(nextCols);
    setJobs((prev) =>
      prev.map((j) => (j.status === oldTitle ? { ...j, status: clean } : j))
    );

    if (isGuestRef.current) {
      await indexedDbStorage.saveColumnsBulk(nextCols);
      const affected = jobsRef.current.filter((j) => j.status === oldTitle);
      if (affected.length > 0) {
        await indexedDbStorage.saveJobsBulk(
          affected.map((j) => ({ ...j, status: clean }))
        );
      }
    } else {
      await supabaseStorage.renameColumn(colId, oldTitle, clean);
    }
    toast.success(`Renamed column to "${clean}"`);
  }, []);

  const reorderColumns = useCallback(
    async (nextOrder: KanbanColumnConfig[]) => {
      const normalized = nextOrder.map((c, idx) => ({ ...c, position: idx }));
      setColumns(normalized);
      if (isGuestRef.current) {
        await indexedDbStorage.saveColumnsBulk(normalized);
      } else {
        await supabaseStorage.reorderColumns(normalized);
      }
    },
    []
  );

  const deleteColumn = useCallback(
    async (colId: string, moveToTitle: string) => {
      const target = columnsRef.current.find((c) => c.id === colId);
      if (!target || target.isDefault) return;

      const oldTitle = target.title;
      const nextCols = columnsRef.current
        .filter((c) => c.id !== colId)
        .map((c, idx) => ({ ...c, position: idx }));

      setColumns(nextCols);
      setJobs((prev) =>
        prev.map((j) =>
          j.status === oldTitle ? { ...j, status: moveToTitle } : j
        )
      );

      if (isGuestRef.current) {
        await indexedDbStorage.saveColumnsBulk(nextCols);
        const affected = jobsRef.current.filter((j) => j.status === oldTitle);
        if (affected.length > 0) {
          await indexedDbStorage.saveJobsBulk(
            affected.map((j) => ({ ...j, status: moveToTitle }))
          );
        }
      } else {
        await supabaseStorage.deleteColumn(colId, oldTitle, moveToTitle);
      }
      toast.success(`Deleted column "${oldTitle}"`);
    },
    []
  );

  const addResume = useCallback(
    async (
      resume: Omit<ResumeEntry, "id" | "createdAt" | "updatedAt">,
      file?: File | null
    ) => {
      if (isGuestRef.current) {
        const now = new Date().toISOString();
        const entry: ResumeEntry = {
          ...resume,
          id: makeLocalId("res"),
          createdAt: now,
          updatedAt: now,
        };
        await indexedDbStorage.saveResume(entry);
        setResumes((prev) => [entry, ...prev]);
        await recordActivity(
          "resume_added",
          `Added resume "${entry.name}" to Resume Library`
        );
        toast.success(`Added resume "${entry.name}"`);
        return entry;
      }

      const entry = await supabaseStorage.createResume(resume, file);
      setResumes((prev) => [entry, ...prev]);
      await recordActivity(
        "resume_added",
        `Added resume "${entry.name}" to Resume Library`
      );
      toast.success(`Added resume "${entry.name}"`);
      return entry;
    },
    [recordActivity]
  );

  const updateResume = useCallback(
    async (id: string, updates: Partial<ResumeEntry>) => {
      if (!updates.name) return;
      if (isGuestRef.current) {
        const existing = resumes.find((r) => r.id === id);
        if (!existing) return;
        const updated = {
          ...existing,
          ...updates,
          updatedAt: new Date().toISOString(),
        };
        await indexedDbStorage.saveResume(updated);
        setResumes((prev) => prev.map((r) => (r.id === id ? updated : r)));
      } else {
        await supabaseStorage.updateResume(id, updates.name);
        setResumes((prev) =>
          prev.map((r) =>
            r.id === id
              ? { ...r, name: updates.name!, updatedAt: new Date().toISOString() }
              : r
          )
        );
      }
      toast.success("Resume updated");
    },
    [resumes]
  );

  const deleteResume = useCallback(
    async (id: string) => {
      const target = resumes.find((r) => r.id === id);
      if (isGuestRef.current) {
        await indexedDbStorage.deleteResume(id);
        const affected = jobsRef.current.filter((j) => j.resumeId === id);
        if (affected.length > 0) {
          await indexedDbStorage.saveJobsBulk(
            affected.map((j) => ({
              ...j,
              resumeId: undefined,
              resumeUsed: undefined,
            }))
          );
        }
      } else {
        // DB foreign key has ON DELETE SET NULL on resume_id; also clear resume_used for affected jobs
        const affected = jobsRef.current.filter((j) => j.resumeId === id);
        await supabaseStorage.deleteResume(id, target?.filePath);
        for (const j of affected) {
          await supabaseStorage.updateJob(
            j.id,
            { resumeId: undefined, resumeUsed: undefined },
            { ...j, resumeId: undefined, resumeUsed: undefined }
          );
        }
      }
      setResumes((prev) => prev.filter((r) => r.id !== id));
      setJobs((prev) =>
        prev.map((j) =>
          j.resumeId === id
            ? { ...j, resumeId: undefined, resumeUsed: undefined }
            : j
        )
      );
      toast.success("Resume removed");
    },
    [resumes]
  );

  const downloadResumeFile = useCallback(async (resume: ResumeEntry) => {
    if (isGuestRef.current) {
      if (resume.fileDataUrl) {
        const a = document.createElement("a");
        a.href = resume.fileDataUrl;
        a.download = resume.fileName || `${resume.name}.${resume.fileType}`;
        a.click();
        return;
      }
      toast.info("No file attached to this guest resume entry.");
      return;
    }
    if (!resume.filePath) {
      toast.info("This resume entry has no uploaded file attached.");
      return;
    }
    const url = await supabaseStorage.getSignedResumeUrl(resume.filePath);
    window.open(url, "_blank", "noopener,noreferrer");
  }, []);

  const updateSettings = useCallback(
    async (updates: Partial<UserSettings>) => {
      const merged: UserSettings = { ...settings, ...updates, id: "default" };
      if (isGuestRef.current) {
        await indexedDbStorage.saveSettings(merged);
      } else {
        await supabaseStorage.saveProfileSettings(merged);
      }
      setSettings(merged);
    },
    [settings]
  );

  const loadDemoData = useCallback(async () => {
    const demoJobs = createDemoJobs();

    if (isGuestRef.current) {
      await indexedDbStorage.saveJobsBulk(demoJobs);
    } else {
      for (const j of demoJobs) {
        const { id: _id, updatedAt: _u, ...rest } = j;
        await supabaseStorage.createJob({
          ...rest,
          resumeId: undefined,
          resumeUsed: undefined,
        });
      }
    }
    await refreshAll();
    toast.success("Sample applications added to your workspace!");
  }, [refreshAll]);

  const removeDemoData = useCallback(async () => {
    if (isGuestRef.current) {
      await indexedDbStorage.deleteDemoJobsAndResumes();
    } else {
      await supabaseStorage.clearAllUserData();
    }
    await refreshAll();
    toast.success("Workspace entries cleared");
  }, [refreshAll]);

  const clearAll = useCallback(async () => {
    if (isGuestRef.current) {
      await indexedDbStorage.clearAllData();
    } else {
      await supabaseStorage.clearAllUserData();
    }
    await refreshAll();
    toast.success("All data cleared");
  }, [refreshAll]);

  const signOut = useCallback(async () => {
    clearGuestCookie();
    setJobs([]);
    setResumes([]);
    setActivities([]);
    setSettings(DEFAULT_USER_SETTINGS);
    try {
      if (!isGuestRef.current) {
        await supabaseStorage.signOut();
      }
    } finally {
      toast.success("Signed out safely");
      window.location.assign("/");
    }
  }, []);

  const hasDemoData = false;

  return (
    <JobTrackerContext.Provider
      value={{
        jobs,
        columns,
        resumes,
        activities,
        settings,
        isLoading,
        isGuest,
        hasDemoData,
        soundEnabled,
        setSoundEnabled,
        pendingGuestMigration,
        importGuestDataToAccount,
        skipGuestMigration,
        addJob,
        updateJob,
        deleteJob,
        duplicateJob,
        changeJobStatus,
        addColumn,
        renameColumn,
        reorderColumns,
        deleteColumn,
        addResume,
        updateResume,
        deleteResume,
        downloadResumeFile,
        updateSettings,
        loadDemoData,
        removeDemoData,
        refreshAll,
        clearAll,
        signOut,
      }}
    >
      {children}
    </JobTrackerContext.Provider>
  );
}

export function useJobTracker(): JobTrackerContextValue {
  const ctx = useContext(JobTrackerContext);
  if (!ctx) {
    throw new Error("useJobTracker must be used inside JobTrackerProvider");
  }
  return ctx;
}
