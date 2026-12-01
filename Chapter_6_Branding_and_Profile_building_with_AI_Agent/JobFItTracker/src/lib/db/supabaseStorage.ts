import { createClient } from "@/lib/supabase/client";
import type {
  ActivityLog,
  ActivityType,
  BackupPayload,
  JobApplication,
  KanbanColumnConfig,
  ResumeEntry,
  UserSettings,
} from "@/types";
import { DEFAULT_JOB_STATUSES } from "@/types";
import { getTodayLocalISO } from "@/lib/utils/date";

export const DEFAULT_USER_SETTINGS: UserSettings = {
  id: "default",
  displayName: "",
  email: "",
  careerTitle: "",
  experienceLevel: "Mid-Level",
  skillsProfile: [],
  experienceYears: 0,
  preferredLocations: [],
  preferredWorkMode: "Any",
  preferredSalaryRange: "",
  theme: "light",
  onboardingCompleted: false,
  welcomeSeen: true,
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function sanitizeUuid(value?: string | null): string | null {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  return UUID_REGEX.test(trimmed) ? trimmed : null;
}

async function requireClientUserId(): Promise<{
  supabase: ReturnType<typeof createClient>;
  userId: string;
  email: string;
  fullName: string;
}> {
  const supabase = createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) {
    throw new Error("Your session has expired. Please sign in again.");
  }
  return {
    supabase,
    userId: user.id,
    email: user.email || "",
    fullName: (user.user_metadata?.full_name as string | undefined) || "",
  };
}

function buildDefaultColumns(): KanbanColumnConfig[] {
  return DEFAULT_JOB_STATUSES.map((title, idx) => ({
    id: `default-${title.toLowerCase()}`,
    title,
    position: idx,
    isDefault: true,
  }));
}

export const supabaseStorage = {
  async fetchAll(): Promise<{
    jobs: JobApplication[];
    resumes: ResumeEntry[];
    activities: ActivityLog[];
    settings: UserSettings;
    columns: KanbanColumnConfig[];
  }> {
    const { supabase, userId, email, fullName } = await requireClientUserId();

    const [
      { data: profileRow, error: profErr },
      { data: jobsRows, error: jobsErr },
      { data: resumesRows, error: resErr },
      { data: interviewsRows },
      { data: followUpsRows },
      { data: actRows },
      { data: colRows },
    ] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase
        .from("jobs")
        .select("*")
        .eq("user_id", userId)
        .order("date_added", { ascending: false }),
      supabase
        .from("resumes")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      supabase.from("interviews").select("*").eq("user_id", userId),
      supabase.from("follow_ups").select("*").eq("user_id", userId),
      supabase
        .from("activities")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(60),
      supabase
        .from("kanban_columns")
        .select("*")
        .eq("user_id", userId)
        .order("position", { ascending: true }),
    ]);

    if (profErr) throw new Error(profErr.message);
    if (jobsErr) throw new Error(jobsErr.message);
    if (resErr) throw new Error(resErr.message);

    const interviewByJob = new Map<string, Record<string, unknown>>();
    for (const row of interviewsRows || []) {
      interviewByJob.set(row.job_id, row);
    }

    const followUpByJob = new Map<string, Record<string, unknown>>();
    for (const row of followUpsRows || []) {
      followUpByJob.set(row.job_id, row);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const jobs: JobApplication[] = (jobsRows || []).map((row: Record<string, any>) => {
      const iv = interviewByJob.get(row.id);
      const fu = followUpByJob.get(row.id);
      return {
        id: row.id,
        companyName: row.company_name,
        jobTitle: row.job_title,
        status: row.status,
        dateAdded: row.date_added || getTodayLocalISO(),
        companyWebsite: row.company_website || undefined,
        jobUrl: row.job_url || undefined,
        linkedinUrl: row.linkedin_url || undefined,
        jobDescription: row.job_description || undefined,
        location: row.location || undefined,
        workMode: row.work_mode || "Remote",
        employmentType: row.employment_type || "Full-time",
        salaryRange: row.salary_range || undefined,
        currency: row.currency || "USD",
        resumeId: row.resume_id || undefined,
        resumeUsed: row.resume_used || undefined,
        recruiterName: row.recruiter_name || undefined,
        recruiterEmail: row.recruiter_email || undefined,
        recruiterLinkedin: row.recruiter_linkedin || undefined,
        dateApplied: row.date_applied || undefined,
        followUpDate:
          (fu?.follow_up_date as string | undefined) ||
          row.follow_up_date ||
          undefined,
        followUpCompleted: Boolean(fu?.completed),
        followUpNotes: (fu?.notes as string | undefined) || undefined,
        interviewDate: (iv?.interview_date as string | undefined) || undefined,
        interviewTime: (iv?.interview_time as string | undefined) || undefined,
        interviewRound: (iv?.interview_round as string | undefined) || undefined,
        interviewType: (iv?.interview_type as JobApplication["interviewType"]) || undefined,
        meetingLink: (iv?.meeting_link as string | undefined) || undefined,
        interviewerDetails:
          (iv?.interviewer_name as string | undefined) || undefined,
        prepNotes: (iv?.preparation_notes as string | undefined) || undefined,
        interviewOutcome:
          (iv?.outcome as JobApplication["interviewOutcome"]) || undefined,
        priority: row.priority || "Medium",
        personalNotes: row.notes || undefined,
        skillsRequired: Array.isArray(row.skills_required)
          ? row.skills_required
          : [],
        updatedAt: row.updated_at || new Date().toISOString(),
      };
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const resumes: ResumeEntry[] = (resumesRows || []).map((row: Record<string, any>) => ({
      id: row.id,
      name: row.resume_name,
      fileName: row.file_name || undefined,
      filePath: row.file_path || undefined,
      fileType: row.file_type || "manual",
      fileSize: row.file_size ? Number(row.file_size) : undefined,
      versionTag: row.version_tag || undefined,
      targetRole: row.target_role || undefined,
      notes: row.notes || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at || row.created_at,
    }));

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const activities: ActivityLog[] = (actRows || []).map((row: Record<string, any>) => ({
      id: row.id,
      type: row.activity_type as ActivityType,
      jobId: row.job_id || undefined,
      description: row.description,
      timestamp: row.created_at,
    }));

    const settings: UserSettings = profileRow
      ? {
          id: "default",
          displayName: profileRow.full_name || fullName || "",
          email: profileRow.email || email,
          careerTitle: profileRow.career_title || "",
          experienceLevel: profileRow.experience_level || "Mid-Level",
          skillsProfile: Array.isArray(profileRow.skills_profile)
            ? profileRow.skills_profile
            : [],
          experienceYears: Number(profileRow.experience_years) || 0,
          preferredLocations: Array.isArray(profileRow.preferred_locations)
            ? profileRow.preferred_locations
            : [],
          preferredWorkMode: profileRow.preferred_work_mode || "Any",
          preferredSalaryRange: profileRow.preferred_salary_range || "",
          theme: profileRow.theme === "dark" ? "dark" : "light",
          onboardingCompleted: Boolean(profileRow.onboarding_completed),
          welcomeSeen: true,
        }
      : { ...DEFAULT_USER_SETTINGS, displayName: fullName, email };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const columns: KanbanColumnConfig[] =
      Array.isArray(colRows) && colRows.length > 0
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ? colRows.map((c: Record<string, any>) => ({
            id: c.id,
            title: c.title,
            position: Number(c.position) || 0,
            isDefault: Boolean(c.is_default),
          }))
        : buildDefaultColumns();

    return { jobs, resumes, activities, settings, columns };
  },

  async createJob(
    input: Omit<JobApplication, "id" | "updatedAt">
  ): Promise<JobApplication> {
    const { supabase, userId } = await requireClientUserId();

    const { data, error } = await supabase
      .from("jobs")
      .insert({
        user_id: userId,
        company_name: input.companyName,
        job_title: input.jobTitle,
        company_website: input.companyWebsite || null,
        job_url: input.jobUrl || null,
        linkedin_url: input.linkedinUrl || null,
        location: input.location || null,
        work_mode: input.workMode,
        employment_type: input.employmentType,
        salary_range: input.salaryRange || null,
        currency: input.currency || "USD",
        status: input.status,
        priority: input.priority,
        resume_id: sanitizeUuid(input.resumeId),
        resume_used: input.resumeUsed || null,
        recruiter_name: input.recruiterName || null,
        recruiter_email: input.recruiterEmail || null,
        recruiter_linkedin: input.recruiterLinkedin || null,
        job_description: input.jobDescription || null,
        notes: input.personalNotes || null,
        skills_required: input.skillsRequired || [],
        date_added: input.dateAdded || getTodayLocalISO(),
        date_applied: input.dateApplied || null,
        follow_up_date: input.followUpDate || null,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to save job.");
    }

    if (input.followUpDate) {
      await supabase.from("follow_ups").insert({
        user_id: userId,
        job_id: data.id,
        follow_up_date: input.followUpDate,
        notes: input.followUpNotes || null,
        completed: Boolean(input.followUpCompleted),
      });
    }

    if (input.interviewDate) {
      await supabase.from("interviews").insert({
        user_id: userId,
        job_id: data.id,
        interview_round: input.interviewRound || null,
        interview_type: input.interviewType || "Technical",
        interview_date: input.interviewDate,
        interview_time: input.interviewTime || null,
        meeting_link: input.meetingLink || null,
        interviewer_name: input.interviewerDetails || null,
        preparation_notes: input.prepNotes || null,
        outcome: input.interviewOutcome || "Pending",
      });
    }

    return {
      ...input,
      id: data.id,
      dateAdded: data.date_added,
      updatedAt: data.updated_at,
    };
  },

  async updateJob(
    id: string,
    updates: Partial<JobApplication>,
    merged: JobApplication
  ): Promise<void> {
    const { supabase, userId } = await requireClientUserId();

    const { error } = await supabase
      .from("jobs")
      .update({
        company_name: merged.companyName,
        job_title: merged.jobTitle,
        company_website: merged.companyWebsite || null,
        job_url: merged.jobUrl || null,
        linkedin_url: merged.linkedinUrl || null,
        location: merged.location || null,
        work_mode: merged.workMode,
        employment_type: merged.employmentType,
        salary_range: merged.salaryRange || null,
        currency: merged.currency || "USD",
        status: merged.status,
        priority: merged.priority,
        resume_id: sanitizeUuid(merged.resumeId),
        resume_used: merged.resumeUsed || null,
        recruiter_name: merged.recruiterName || null,
        recruiter_email: merged.recruiterEmail || null,
        recruiter_linkedin: merged.recruiterLinkedin || null,
        job_description: merged.jobDescription || null,
        notes: merged.personalNotes || null,
        skills_required: merged.skillsRequired || [],
        date_added: merged.dateAdded,
        date_applied: merged.dateApplied || null,
        follow_up_date: merged.followUpDate || null,
      })
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw new Error(error.message);

    // Sync follow_ups table if follow-up fields touched
    if (
      "followUpDate" in updates ||
      "followUpCompleted" in updates ||
      "followUpNotes" in updates
    ) {
      const { data: existingFu } = await supabase
        .from("follow_ups")
        .select("id")
        .eq("job_id", id)
        .eq("user_id", userId)
        .maybeSingle();

      if (merged.followUpDate) {
        if (existingFu) {
          await supabase
            .from("follow_ups")
            .update({
              follow_up_date: merged.followUpDate,
              notes: merged.followUpNotes || null,
              completed: Boolean(merged.followUpCompleted),
            })
            .eq("id", existingFu.id)
            .eq("user_id", userId);
        } else {
          await supabase.from("follow_ups").insert({
            user_id: userId,
            job_id: id,
            follow_up_date: merged.followUpDate,
            notes: merged.followUpNotes || null,
            completed: Boolean(merged.followUpCompleted),
          });
        }
      } else if (existingFu) {
        await supabase
          .from("follow_ups")
          .delete()
          .eq("id", existingFu.id)
          .eq("user_id", userId);
      }
    }

    // Sync interviews table if interview fields touched
    if (
      "interviewDate" in updates ||
      "interviewTime" in updates ||
      "interviewRound" in updates ||
      "interviewType" in updates ||
      "meetingLink" in updates ||
      "interviewerDetails" in updates ||
      "prepNotes" in updates ||
      "interviewOutcome" in updates
    ) {
      const { data: existingIv } = await supabase
        .from("interviews")
        .select("id")
        .eq("job_id", id)
        .eq("user_id", userId)
        .maybeSingle();

      if (merged.interviewDate) {
        if (existingIv) {
          await supabase
            .from("interviews")
            .update({
              interview_round: merged.interviewRound || null,
              interview_type: merged.interviewType || "Technical",
              interview_date: merged.interviewDate,
              interview_time: merged.interviewTime || null,
              meeting_link: merged.meetingLink || null,
              interviewer_name: merged.interviewerDetails || null,
              preparation_notes: merged.prepNotes || null,
              outcome: merged.interviewOutcome || "Pending",
            })
            .eq("id", existingIv.id)
            .eq("user_id", userId);
        } else {
          await supabase.from("interviews").insert({
            user_id: userId,
            job_id: id,
            interview_round: merged.interviewRound || null,
            interview_type: merged.interviewType || "Technical",
            interview_date: merged.interviewDate,
            interview_time: merged.interviewTime || null,
            meeting_link: merged.meetingLink || null,
            interviewer_name: merged.interviewerDetails || null,
            preparation_notes: merged.prepNotes || null,
            outcome: merged.interviewOutcome || "Pending",
          });
        }
      } else if (existingIv) {
        await supabase
          .from("interviews")
          .delete()
          .eq("id", existingIv.id)
          .eq("user_id", userId);
      }
    }
  },

  async deleteJob(id: string): Promise<void> {
    const { supabase, userId } = await requireClientUserId();
    const { error } = await supabase
      .from("jobs")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);
    if (error) throw new Error(error.message);
  },

  async addActivity(
    type: ActivityType,
    description: string,
    jobId?: string
  ): Promise<ActivityLog> {
    const { supabase, userId } = await requireClientUserId();
    const { data, error } = await supabase
      .from("activities")
      .insert({
        user_id: userId,
        job_id: sanitizeUuid(jobId),
        activity_type: type,
        description,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to record activity.");
    }

    return {
      id: data.id,
      type: data.activity_type as ActivityType,
      jobId: data.job_id || undefined,
      description: data.description,
      timestamp: data.created_at,
    };
  },

  async createResume(
    input: Omit<ResumeEntry, "id" | "createdAt" | "updatedAt">,
    file?: File | null
  ): Promise<ResumeEntry> {
    const { supabase, userId } = await requireClientUserId();

    let filePath: string | null = null;
    let fileName = input.fileName || null;
    let fileSize = input.fileSize || null;
    let fileType = input.fileType;

    if (file) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storagePath = `${userId}/${Date.now()}-${safeName}`;
      const { error: uploadErr } = await supabase.storage
        .from("resumes")
        .upload(storagePath, file, {
          upsert: false,
          contentType: file.type || undefined,
        });
      if (uploadErr) {
        throw new Error(`Upload failed: ${uploadErr.message}`);
      }
      filePath = storagePath;
      fileName = file.name;
      fileSize = file.size;
      fileType = file.name.toLowerCase().endsWith(".docx") ? "docx" : "pdf";
    }

    const { data, error } = await supabase
      .from("resumes")
      .insert({
        user_id: userId,
        resume_name: input.name,
        file_path: filePath,
        file_name: fileName,
        file_type: fileType,
        file_size: fileSize,
        version_tag: input.versionTag || "v1.0",
        target_role: input.targetRole || null,
        notes: input.notes || null,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to save resume metadata.");
    }

    return {
      id: data.id,
      name: data.resume_name,
      fileName: data.file_name || undefined,
      filePath: data.file_path || undefined,
      fileType: data.file_type,
      fileSize: data.file_size ? Number(data.file_size) : undefined,
      versionTag: data.version_tag || undefined,
      targetRole: data.target_role || undefined,
      notes: data.notes || undefined,
      createdAt: data.created_at,
      updatedAt: data.updated_at || data.created_at,
    };
  },

  async updateResume(id: string, name: string): Promise<void> {
    const { supabase, userId } = await requireClientUserId();
    const { error } = await supabase
      .from("resumes")
      .update({ resume_name: name })
      .eq("id", id)
      .eq("user_id", userId);
    if (error) throw new Error(error.message);
  },

  async deleteResume(id: string, filePath?: string): Promise<void> {
    const { supabase, userId } = await requireClientUserId();
    if (filePath) {
      await supabase.storage.from("resumes").remove([filePath]);
    }
    const { error } = await supabase
      .from("resumes")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);
    if (error) throw new Error(error.message);
  },

  async getSignedResumeUrl(filePath: string): Promise<string> {
    const { supabase } = await requireClientUserId();
    const { data, error } = await supabase.storage
      .from("resumes")
      .createSignedUrl(filePath, 60);
    if (error || !data?.signedUrl) {
      throw new Error(error?.message || "Unable to generate secure download link.");
    }
    return data.signedUrl;
  },

  async saveProfileSettings(settings: UserSettings): Promise<void> {
    const { supabase, userId, email } = await requireClientUserId();
    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      full_name: settings.displayName,
      email: settings.email || email,
      career_title: settings.careerTitle,
      experience_level: settings.experienceLevel || "Mid-Level",
      experience_years: settings.experienceYears,
      skills_profile: settings.skillsProfile,
      preferred_locations: settings.preferredLocations,
      preferred_work_mode: settings.preferredWorkMode,
      preferred_salary_range: settings.preferredSalaryRange,
      theme: settings.theme,
      onboarding_completed: settings.onboardingCompleted,
    });
    if (error) throw new Error(error.message);
  },

  async exportBackup(): Promise<BackupPayload> {
    const all = await this.fetchAll();
    return {
      version: 2,
      exportedAt: new Date().toISOString(),
      jobs: all.jobs,
      resumes: all.resumes,
      activities: all.activities,
      settings: all.settings,
    };
  },

  async importBackup(
    payload: unknown,
    mode: "merge" | "replace"
  ): Promise<{ jobsImported: number }> {
    if (!payload || typeof payload !== "object") {
      throw new Error("Invalid backup file format.");
    }
    const data = payload as Partial<BackupPayload>;
    if (!Array.isArray(data.jobs)) {
      throw new Error("Backup file is missing a valid 'jobs' array.");
    }

    const { supabase, userId } = await requireClientUserId();

    if (mode === "replace") {
      await supabase.from("jobs").delete().eq("user_id", userId);
    }

    let jobsImported = 0;
    for (const j of data.jobs) {
      if (!j?.companyName || !j?.jobTitle) continue;
      await this.createJob({
        companyName: j.companyName,
        jobTitle: j.jobTitle,
        status: j.status || "Wishlist",
        dateAdded: j.dateAdded || getTodayLocalISO(),
        workMode: j.workMode || "Remote",
        employmentType: j.employmentType || "Full-time",
        priority: j.priority || "Medium",
        skillsRequired: Array.isArray(j.skillsRequired) ? j.skillsRequired : [],
        companyWebsite: j.companyWebsite,
        jobUrl: j.jobUrl,
        linkedinUrl: j.linkedinUrl,
        jobDescription: j.jobDescription,
        location: j.location,
        salaryRange: j.salaryRange,
        currency: j.currency,
        resumeUsed: j.resumeUsed,
        recruiterName: j.recruiterName,
        recruiterEmail: j.recruiterEmail,
        recruiterLinkedin: j.recruiterLinkedin,
        dateApplied: j.dateApplied,
        followUpDate: j.followUpDate,
        followUpCompleted: j.followUpCompleted,
        followUpNotes: j.followUpNotes,
        interviewDate: j.interviewDate,
        interviewTime: j.interviewTime,
        interviewRound: j.interviewRound,
        interviewType: j.interviewType,
        meetingLink: j.meetingLink,
        interviewerDetails: j.interviewerDetails,
        prepNotes: j.prepNotes,
        interviewOutcome: j.interviewOutcome,
        personalNotes: j.personalNotes,
      });
      jobsImported++;
    }

    return { jobsImported };
  },

  async clearAllUserData(): Promise<void> {
    const { supabase, userId } = await requireClientUserId();
    await Promise.all([
      supabase.from("activities").delete().eq("user_id", userId),
      supabase.from("interviews").delete().eq("user_id", userId),
      supabase.from("follow_ups").delete().eq("user_id", userId),
      supabase.from("jobs").delete().eq("user_id", userId),
      supabase.from("resumes").delete().eq("user_id", userId),
    ]);
  },

  async signOut(): Promise<void> {
    const supabase = createClient();
    await supabase.auth.signOut();
  },

  async ensureColumnsSeeded(
    currentCols: KanbanColumnConfig[]
  ): Promise<KanbanColumnConfig[]> {
    const { supabase, userId } = await requireClientUserId();
    const { data: existing } = await supabase
      .from("kanban_columns")
      .select("*")
      .eq("user_id", userId)
      .order("position", { ascending: true });

    if (existing && existing.length > 0) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return existing.map((c: Record<string, any>) => ({
        id: c.id,
        title: c.title,
        position: Number(c.position) || 0,
        isDefault: Boolean(c.is_default),
      }));
    }

    const toInsert = currentCols.map((c, idx) => ({
      user_id: userId,
      title: c.title,
      position: idx,
      is_default: c.isDefault,
    }));

    const { data: inserted, error } = await supabase
      .from("kanban_columns")
      .insert(toInsert)
      .select("*")
      .order("position", { ascending: true });

    if (error || !inserted) {
      throw new Error(error?.message || "Failed to initialize board columns.");
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return inserted.map((c: Record<string, any>) => ({
      id: c.id,
      title: c.title,
      position: Number(c.position) || 0,
      isDefault: Boolean(c.is_default),
    }));
  },

  async createColumn(
    title: string,
    currentCols: KanbanColumnConfig[]
  ): Promise<KanbanColumnConfig[]> {
    const { supabase, userId } = await requireClientUserId();
    const seeded = await this.ensureColumnsSeeded(currentCols);
    const nextPos = seeded.length;

    const { error } = await supabase.from("kanban_columns").insert({
      user_id: userId,
      title: title.trim(),
      position: nextPos,
      is_default: false,
    });
    if (error) throw new Error(error.message);

    const { data: updated } = await supabase
      .from("kanban_columns")
      .select("*")
      .eq("user_id", userId)
      .order("position", { ascending: true });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (updated || []).map((c: Record<string, any>) => ({
      id: c.id,
      title: c.title,
      position: Number(c.position) || 0,
      isDefault: Boolean(c.is_default),
    }));
  },

  async renameColumn(
    colId: string,
    oldTitle: string,
    newTitle: string
  ): Promise<void> {
    const { supabase, userId } = await requireClientUserId();
    const { error: colErr } = await supabase
      .from("kanban_columns")
      .update({ title: newTitle.trim() })
      .eq("id", colId)
      .eq("user_id", userId);
    if (colErr) throw new Error(colErr.message);

    const { error: jobErr } = await supabase
      .from("jobs")
      .update({ status: newTitle.trim() })
      .eq("user_id", userId)
      .eq("status", oldTitle);
    if (jobErr) throw new Error(jobErr.message);
  },

  async reorderColumns(columns: KanbanColumnConfig[]): Promise<void> {
    const { supabase, userId } = await requireClientUserId();
    const seeded = await this.ensureColumnsSeeded(columns);
    const idByTitle = new Map(seeded.map((c) => [c.title, c.id]));

    await Promise.all(
      columns.map((col, idx) => {
        const realId = idByTitle.get(col.title) || col.id;
        return supabase
          .from("kanban_columns")
          .update({ position: idx })
          .eq("id", realId)
          .eq("user_id", userId);
      })
    );
  },

  async deleteColumn(
    colId: string,
    oldTitle: string,
    moveToTitle: string
  ): Promise<void> {
    const { supabase, userId } = await requireClientUserId();
    const { error: moveErr } = await supabase
      .from("jobs")
      .update({ status: moveToTitle })
      .eq("user_id", userId)
      .eq("status", oldTitle);
    if (moveErr) throw new Error(moveErr.message);

    const { error: delErr } = await supabase
      .from("kanban_columns")
      .delete()
      .eq("id", colId)
      .eq("user_id", userId);
    if (delErr) throw new Error(delErr.message);
  },

  async migrateGuestData(
    guestJobs: JobApplication[],
    guestColumns: KanbanColumnConfig[]
  ): Promise<{ jobsImported: number; columnsImported: number }> {
    const { supabase, userId } = await requireClientUserId();
    const [{ data: existingJobs }, { data: existingCols }] = await Promise.all([
      supabase
        .from("jobs")
        .select("company_name, job_title, date_added")
        .eq("user_id", userId),
      supabase.from("kanban_columns").select("title").eq("user_id", userId),
    ]);

    const existingColTitles = new Set(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (existingCols || []).map((c: Record<string, any>) =>
        String(c.title).toLowerCase()
      )
    );

    const customGuestCols = guestColumns.filter(
      (c) => !c.isDefault && !existingColTitles.has(c.title.toLowerCase())
    );
    let columnsImported = 0;
    if (customGuestCols.length > 0) {
      let currentCols = await this.ensureColumnsSeeded(buildDefaultColumns());
      for (const col of customGuestCols) {
        currentCols = await this.createColumn(col.title, currentCols);
        columnsImported++;
      }
    }

    const existingJobKeys = new Set(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (existingJobs || []).map((j: Record<string, any>) =>
        `${String(j.company_name).toLowerCase()}::${String(j.job_title).toLowerCase()}::${String(j.date_added)}`
      )
    );

    let jobsImported = 0;
    for (const j of guestJobs) {
      const key = `${j.companyName.toLowerCase()}::${j.jobTitle.toLowerCase()}::${j.dateAdded}`;
      if (existingJobKeys.has(key)) continue;
      await this.createJob({
        ...j,
        resumeId: undefined, // Do not reference local guest resume IDs
        isDemo: false,
      });
      existingJobKeys.add(key);
      jobsImported++;
    }

    return { jobsImported, columnsImported };
  },
};
