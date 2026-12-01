export const DEFAULT_JOB_STATUSES = [
  "Wishlist",
  "Applied",
  "Follow-up",
  "Interview",
  "Offer",
  "Rejected",
] as const;

export type DefaultJobStatus = (typeof DEFAULT_JOB_STATUSES)[number];
export type JobStatus = string;

export interface KanbanColumnConfig {
  id: string;
  title: string;
  position: number;
  isDefault: boolean;
}

export type WorkMode = "Remote" | "Hybrid" | "On-site";

export type EmploymentType =
  | "Full-time"
  | "Part-time"
  | "Contract"
  | "Internship";

export type PriorityLevel = "Low" | "Medium" | "High";

export type InterviewType =
  | "Phone Screen"
  | "Technical"
  | "System Design"
  | "Behavioral"
  | "Onsite"
  | "Final"
  | "Other";

export type InterviewOutcome =
  | "Pending"
  | "Passed"
  | "Next Round"
  | "Rejected"
  | "Offer";

export interface JobApplication {
  id: string;
  companyName: string;
  jobTitle: string;
  status: JobStatus;
  dateAdded: string; // Local YYYY-MM-DD

  companyWebsite?: string;
  jobUrl?: string;
  linkedinUrl?: string;
  jobDescription?: string;
  location?: string;
  workMode: WorkMode;
  employmentType: EmploymentType;
  salaryRange?: string;
  currency?: string;
  resumeId?: string;
  resumeUsed?: string;

  recruiterName?: string;
  recruiterEmail?: string;
  recruiterLinkedin?: string;

  dateApplied?: string; // Local YYYY-MM-DD
  followUpDate?: string; // Local YYYY-MM-DD
  followUpCompleted?: boolean;
  followUpNotes?: string;

  interviewDate?: string; // Local YYYY-MM-DD
  interviewTime?: string; // HH:MM
  interviewRound?: string;
  interviewType?: InterviewType;
  meetingLink?: string;
  interviewerDetails?: string;
  prepNotes?: string;
  interviewOutcome?: InterviewOutcome;

  priority: PriorityLevel;
  personalNotes?: string;
  skillsRequired: string[];

  isDemo?: boolean;
  updatedAt: string; // ISO string
}

export interface ResumeEntry {
  id: string;
  name: string;
  fileName?: string;
  filePath?: string;
  fileType: "pdf" | "docx" | "manual";
  fileSize?: number;
  fileDataUrl?: string; // Legacy backup field; cloud files use Supabase Storage filePath
  versionTag?: string;
  targetRole?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export type ActivityType =
  | "job_added"
  | "status_updated"
  | "interview_scheduled"
  | "followup_completed"
  | "offer_received"
  | "job_edited"
  | "resume_added";

export interface ActivityLog {
  id: string;
  type: ActivityType;
  jobId?: string;
  companyName?: string;
  jobTitle?: string;
  description: string;
  timestamp: string; // ISO string
}

export interface UserSettings {
  id: "default";
  displayName: string;
  email?: string;
  careerTitle: string;
  experienceLevel?: string;
  skillsProfile: string[];
  experienceYears: number;
  preferredLocations: string[];
  preferredWorkMode: WorkMode | "Any";
  preferredSalaryRange: string;
  theme: "light" | "dark";
  onboardingCompleted: boolean;
  welcomeSeen: boolean;
}

export type NavSection =
  | "dashboard"
  | "applications"
  | "board"
  | "followups"
  | "calendar"
  | "analytics"
  | "resumes"
  | "fit-analyzer"
  | "settings";

export interface BackupPayload {
  version: number;
  exportedAt: string;
  jobs: JobApplication[];
  resumes: ResumeEntry[];
  activities: ActivityLog[];
  settings: UserSettings;
}
