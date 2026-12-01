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
import {
  supabaseStorage,
  DEFAULT_USER_SETTINGS,
} from "@/lib/db/supabaseStorage";
import { createDemoJobs, createDemoResumes } from "@/lib/db/seedData";
import { playWoodenTapSound } from "@/lib/utils/sound";
import type {
  ActivityLog,
  ActivityType,
  JobApplication,
  JobStatus,
  ResumeEntry,
  UserSettings,
} from "@/types";
import { getTodayLocalISO } from "@/lib/utils/date";

const SOUND_PREF_KEY = "jobfittracker_sound_enabled";

interface JobTrackerContextValue {
  jobs: JobApplication[];
  resumes: ResumeEntry[];
  activities: ActivityLog[];
  settings: UserSettings;
  isLoading: boolean;
  hasDemoData: boolean;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;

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

export function JobTrackerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [jobs, setJobs] = useState<JobApplication[]>([]);
  const [resumes, setResumes] = useState<ResumeEntry[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [soundEnabled, setSoundEnabledState] = useState(true);

  const jobsRef = useRef<JobApplication[]>([]);
  jobsRef.current = jobs;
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
      const data = await supabaseStorage.fetchAll();
      setJobs(data.jobs);
      setResumes(data.resumes);
      setActivities(data.activities);
      setSettings(data.settings);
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
  }, [refreshAll]);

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
        const entry = await supabaseStorage.addActivity(type, description, jobId);
        setActivities((prev) => [entry, ...prev].slice(0, 60));
      } catch {
        // Non-blocking activity log failure
      }
    },
    []
  );

  const addJob = useCallback(
    async (
      input: Omit<JobApplication, "id" | "updatedAt"> & { id?: string }
    ) => {
      const created = await supabaseStorage.createJob(input);
      setJobs((prev) => [created, ...prev]);
      await recordActivity(
        "job_added",
        `Added ${created.companyName} — ${created.jobTitle} (${created.status})`,
        created.id
      );
      toast.success(`Saved ${created.companyName} to your workspace`);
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
      const existing = jobs.find((j) => j.id === id);
      if (!existing) return;
      const merged: JobApplication = {
        ...existing,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      await supabaseStorage.updateJob(id, updates, merged);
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
    [jobs, recordActivity]
  );

  const deleteJob = useCallback(
    async (id: string) => {
      const existing = jobs.find((j) => j.id === id);
      await supabaseStorage.deleteJob(id);
      setJobs((prev) => prev.filter((j) => j.id !== id));
      toast.success(
        existing ? `Removed ${existing.companyName}` : "Application deleted"
      );
    },
    [jobs]
  );

  const duplicateJob = useCallback(
    async (job: JobApplication) => {
      const { id: _id, updatedAt: _u, ...rest } = job;
      const created = await supabaseStorage.createJob({
        ...rest,
        jobTitle: `${job.jobTitle} (Copy)`,
        dateAdded: getTodayLocalISO(),
        isDemo: false,
      });
      setJobs((prev) => [created, ...prev]);
      await recordActivity(
        "job_added",
        `Duplicated ${created.companyName} — ${created.jobTitle}`,
        created.id
      );
      toast.success("Application duplicated");
    },
    [recordActivity]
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

      // Optimistic UI update: move card immediately without waiting for Supabase
      setJobs((prev) => prev.map((j) => (j.id === id ? merged : j)));

      try {
        await supabaseStorage.updateJob(id, updates, merged);

        // Ignore stale completion if a newer drag on the same job already started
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
      } catch (err) {
        // Roll back only if no newer optimistic update superseded this one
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

  const addResume = useCallback(
    async (
      resume: Omit<ResumeEntry, "id" | "createdAt" | "updatedAt">,
      file?: File | null
    ) => {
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
      await supabaseStorage.updateResume(id, updates.name);
      setResumes((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, name: updates.name!, updatedAt: new Date().toISOString() } : r
        )
      );
      toast.success("Resume updated");
    },
    []
  );

  const deleteResume = useCallback(
    async (id: string) => {
      const target = resumes.find((r) => r.id === id);
      await supabaseStorage.deleteResume(id, target?.filePath);
      setResumes((prev) => prev.filter((r) => r.id !== id));
      toast.success("Resume removed");
    },
    [resumes]
  );

  const downloadResumeFile = useCallback(async (resume: ResumeEntry) => {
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
      await supabaseStorage.saveProfileSettings(merged);
      setSettings(merged);
    },
    [settings]
  );

  const loadDemoData = useCallback(async () => {
    const demoResumes = createDemoResumes();
    const demoJobs = createDemoJobs(demoResumes);

    const resumeIdMap = new Map<string, string>();
    for (const r of demoResumes) {
      const { id: oldId, createdAt: _c, updatedAt: _u, ...rest } = r;
      const createdResume = await supabaseStorage.createResume(rest);
      resumeIdMap.set(oldId, createdResume.id);
    }
    for (const j of demoJobs) {
      const { id: _id, updatedAt: _u, ...rest } = j;
      const mappedResumeId = rest.resumeId
        ? resumeIdMap.get(rest.resumeId)
        : undefined;
      await supabaseStorage.createJob({
        ...rest,
        resumeId: mappedResumeId,
      });
    }
    await refreshAll();
    toast.success("Sample applications added to your workspace!");
  }, [refreshAll]);

  const removeDemoData = useCallback(async () => {
    await supabaseStorage.clearAllUserData();
    await refreshAll();
    toast.success("Workspace entries cleared");
  }, [refreshAll]);

  const clearAll = useCallback(async () => {
    await supabaseStorage.clearAllUserData();
    await refreshAll();
    toast.success("All user data cleared");
  }, [refreshAll]);

  const signOut = useCallback(async () => {
    await supabaseStorage.signOut();
    setJobs([]);
    setResumes([]);
    setActivities([]);
    router.push("/");
    router.refresh();
    toast.success("Signed out safely");
  }, [router]);

  const hasDemoData = false;

  return (
    <JobTrackerContext.Provider
      value={{
        jobs,
        resumes,
        activities,
        settings,
        isLoading,
        hasDemoData,
        soundEnabled,
        setSoundEnabled,
        addJob,
        updateJob,
        deleteJob,
        duplicateJob,
        changeJobStatus,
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
