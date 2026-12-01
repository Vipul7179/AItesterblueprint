import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type {
  ActivityLog,
  BackupPayload,
  JobApplication,
  KanbanColumnConfig,
  ResumeEntry,
  UserSettings,
} from "@/types";
import { DEFAULT_JOB_STATUSES } from "@/types";

const DB_NAME = "jobfittracker_db";
const DB_VERSION = 2;

interface JobFitTrackerSchema extends DBSchema {
  jobs: {
    key: string;
    value: JobApplication;
    indexes: {
      "by-status": string;
      "by-date": string;
    };
  };
  resumes: {
    key: string;
    value: ResumeEntry;
  };
  activities: {
    key: string;
    value: ActivityLog;
    indexes: {
      "by-timestamp": string;
    };
  };
  settings: {
    key: string;
    value: UserSettings;
  };
  columns: {
    key: string;
    value: KanbanColumnConfig;
  };
}

export const DEFAULT_GUEST_COLUMNS: KanbanColumnConfig[] =
  DEFAULT_JOB_STATUSES.map((title, idx) => ({
    id: `default-${title.toLowerCase()}`,
    title,
    position: idx,
    isDefault: true,
  }));

export const DEFAULT_SETTINGS: UserSettings = {
  id: "default",
  displayName: "",
  careerTitle: "",
  skillsProfile: [],
  experienceYears: 0,
  preferredLocations: [],
  preferredWorkMode: "Any",
  preferredSalaryRange: "",
  theme: "light",
  onboardingCompleted: false,
  welcomeSeen: false,
};

let dbPromise: Promise<IDBPDatabase<JobFitTrackerSchema>> | null = null;

function getDb(): Promise<IDBPDatabase<JobFitTrackerSchema>> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("IndexedDB is only available in the browser."));
  }
  if (!dbPromise) {
    dbPromise = openDB<JobFitTrackerSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("jobs")) {
          const jobStore = db.createObjectStore("jobs", { keyPath: "id" });
          jobStore.createIndex("by-status", "status");
          jobStore.createIndex("by-date", "dateAdded");
        }
        if (!db.objectStoreNames.contains("resumes")) {
          db.createObjectStore("resumes", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("activities")) {
          const actStore = db.createObjectStore("activities", { keyPath: "id" });
          actStore.createIndex("by-timestamp", "timestamp");
        }
        if (!db.objectStoreNames.contains("settings")) {
          db.createObjectStore("settings", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("columns")) {
          db.createObjectStore("columns", { keyPath: "id" });
        }
      },
      blocked() {
        console.warn("JobFitTracker database upgrade blocked by another tab.");
      },
    });
  }
  return dbPromise;
}

export const storage = {
  async getAllJobs(): Promise<JobApplication[]> {
    try {
      const db = await getDb();
      const jobs = await db.getAll("jobs");
      return jobs.filter(
        (j) => j && typeof j.id === "string" && typeof j.companyName === "string"
      );
    } catch (err) {
      console.error("Failed to load jobs from IndexedDB:", err);
      throw new Error("Unable to access browser storage for jobs.");
    }
  },

  async saveJob(job: JobApplication): Promise<void> {
    const db = await getDb();
    await db.put("jobs", job);
  },

  async saveJobsBulk(jobs: JobApplication[]): Promise<void> {
    const db = await getDb();
    const tx = db.transaction("jobs", "readwrite");
    await Promise.all(jobs.map((job) => tx.store.put(job)));
    await tx.done;
  },

  async deleteJob(id: string): Promise<void> {
    const db = await getDb();
    await db.delete("jobs", id);
  },

  async deleteDemoJobsAndResumes(): Promise<void> {
    const db = await getDb();
    const jobs = await db.getAll("jobs");
    const resumes = await db.getAll("resumes");

    const jobTx = db.transaction("jobs", "readwrite");
    for (const j of jobs) {
      if (j.isDemo) await jobTx.store.delete(j.id);
    }
    await jobTx.done;

    const resTx = db.transaction("resumes", "readwrite");
    for (const r of resumes) {
      if (r.isDemo) await resTx.store.delete(r.id);
    }
    await resTx.done;
  },

  async getAllResumes(): Promise<ResumeEntry[]> {
    try {
      const db = await getDb();
      const resumes = await db.getAll("resumes");
      return resumes.filter((r) => r && typeof r.id === "string" && typeof r.name === "string");
    } catch (err) {
      console.error("Failed to load resumes:", err);
      return [];
    }
  },

  async saveResume(resume: ResumeEntry): Promise<void> {
    const db = await getDb();
    await db.put("resumes", resume);
  },

  async deleteResume(id: string): Promise<void> {
    const db = await getDb();
    await db.delete("resumes", id);
  },

  async getAllActivities(): Promise<ActivityLog[]> {
    try {
      const db = await getDb();
      const list = await db.getAll("activities");
      return list
        .filter((a) => a && typeof a.id === "string")
        .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    } catch (err) {
      console.error("Failed to load activities:", err);
      return [];
    }
  },

  async addActivity(activity: ActivityLog): Promise<void> {
    const db = await getDb();
    await db.put("activities", activity);
  },

  async getSettings(): Promise<UserSettings> {
    try {
      const db = await getDb();
      const stored = await db.get("settings", "default");
      if (!stored) {
        await db.put("settings", DEFAULT_SETTINGS);
        return DEFAULT_SETTINGS;
      }
      return { ...DEFAULT_SETTINGS, ...stored };
    } catch (err) {
      console.error("Failed to load settings:", err);
      return DEFAULT_SETTINGS;
    }
  },

  async saveSettings(settings: UserSettings): Promise<void> {
    const db = await getDb();
    await db.put("settings", { ...settings, id: "default" });
  },

  async exportBackup(): Promise<BackupPayload> {
    const [jobs, resumes, activities, settings] = await Promise.all([
      this.getAllJobs(),
      this.getAllResumes(),
      this.getAllActivities(),
      this.getSettings(),
    ]);
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      jobs,
      resumes,
      activities,
      settings,
    };
  },

  async importBackup(
    payload: unknown,
    mode: "merge" | "replace"
  ): Promise<{ jobsImported: number; resumesImported: number }> {
    if (!payload || typeof payload !== "object") {
      throw new Error("Invalid backup file format.");
    }
    const data = payload as Partial<BackupPayload>;
    if (!Array.isArray(data.jobs)) {
      throw new Error("Backup file is missing a valid 'jobs' array.");
    }

    const validJobs = data.jobs.filter(
      (j): j is JobApplication =>
        Boolean(j && typeof j.id === "string" && typeof j.companyName === "string" && typeof j.jobTitle === "string")
    );
    const validResumes = Array.isArray(data.resumes)
      ? data.resumes.filter(
          (r): r is ResumeEntry => Boolean(r && typeof r.id === "string" && typeof r.name === "string")
        )
      : [];
    const validActivities = Array.isArray(data.activities)
      ? data.activities.filter(
          (a): a is ActivityLog => Boolean(a && typeof a.id === "string" && typeof a.description === "string")
        )
      : [];

    const db = await getDb();

    if (mode === "replace") {
      await Promise.all([
        db.clear("jobs"),
        db.clear("resumes"),
        db.clear("activities"),
      ]);
    }

    const existingJobs = mode === "merge" ? await this.getAllJobs() : [];
    const existingJobIds = new Set(existingJobs.map((j) => j.id));

    let jobsImported = 0;
    const jobTx = db.transaction("jobs", "readwrite");
    for (const job of validJobs) {
      if (mode === "merge" && existingJobIds.has(job.id)) {
        continue;
      }
      await jobTx.store.put(job);
      jobsImported++;
    }
    await jobTx.done;

    const existingResumes = mode === "merge" ? await this.getAllResumes() : [];
    const existingResumeIds = new Set(existingResumes.map((r) => r.id));
    let resumesImported = 0;
    const resTx = db.transaction("resumes", "readwrite");
    for (const r of validResumes) {
      if (mode === "merge" && existingResumeIds.has(r.id)) {
        continue;
      }
      await resTx.store.put(r);
      resumesImported++;
    }
    await resTx.done;

    const actTx = db.transaction("activities", "readwrite");
    for (const a of validActivities) {
      await actTx.store.put(a);
    }
    await actTx.done;

    if (data.settings && typeof data.settings === "object") {
      await this.saveSettings({
        ...DEFAULT_SETTINGS,
        ...data.settings,
        id: "default",
      });
    }

    return { jobsImported, resumesImported };
  },

  async getAllColumns(): Promise<KanbanColumnConfig[]> {
    try {
      const db = await getDb();
      const cols = await db.getAll("columns");
      if (!cols || cols.length === 0) {
        return DEFAULT_GUEST_COLUMNS;
      }
      return [...cols].sort((a, b) => a.position - b.position);
    } catch {
      return DEFAULT_GUEST_COLUMNS;
    }
  },

  async saveColumnsBulk(cols: KanbanColumnConfig[]): Promise<void> {
    const db = await getDb();
    const tx = db.transaction("columns", "readwrite");
    await tx.store.clear();
    await Promise.all(cols.map((c) => tx.store.put(c)));
    await tx.done;
  },

  async clearAllData(): Promise<void> {
    const db = await getDb();
    await Promise.all([
      db.clear("jobs"),
      db.clear("resumes"),
      db.clear("activities"),
      db.clear("columns"),
      db.put("settings", {
        ...DEFAULT_SETTINGS,
        welcomeSeen: true,
        onboardingCompleted: true,
      }),
    ]);
  },
};
