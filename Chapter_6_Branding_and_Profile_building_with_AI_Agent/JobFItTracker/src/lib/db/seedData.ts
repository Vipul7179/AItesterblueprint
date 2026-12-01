import type { ActivityLog, JobApplication, ResumeEntry } from "@/types";
import { addDaysLocalISO } from "@/lib/utils/date";

function makeUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function createDemoResumes(): ResumeEntry[] {
  return [];
}

export function createDemoJobs(): JobApplication[] {
  const now = new Date().toISOString();
  return [
    {
      id: makeUuid(),
      companyName: "Linear Labs",
      jobTitle: "Senior Product Engineer",
      status: "Interview",
      dateAdded: addDaysLocalISO(-12),
      dateApplied: addDaysLocalISO(-11),
      followUpDate: addDaysLocalISO(2),
      followUpCompleted: false,
      followUpNotes: "Send thank-you note after system design session.",
      interviewDate: addDaysLocalISO(1),
      interviewTime: "14:00",
      interviewRound: "Round 2 — System Design & Architecture",
      interviewType: "System Design",
      meetingLink: "https://meet.google.com/demo-linear-sync",
      interviewerDetails: "Elena Rostova (Staff Engineer)",
      prepNotes: "Review local-first sync engines, IndexedDB performance, and optimistic UI patterns.",
      interviewOutcome: "Pending",
      location: "San Francisco, CA",
      workMode: "Remote",
      employmentType: "Full-time",
      salaryRange: "$175,000 - $205,000",
      currency: "USD",
      companyWebsite: "https://linear.app",
      jobUrl: "https://linear.app/careers",
      recruiterName: "Maya Lin",
      recruiterEmail: "maya.lin@linearlabs.example",
      priority: "High",
      skillsRequired: ["TypeScript", "React", "Next.js", "IndexedDB", "CSS"],
      personalNotes: "Strong culture fit. Product craft is top priority.",
      jobDescription:
        "We are looking for a Senior Product Engineer with 4+ years of experience in TypeScript, React, Next.js, and local-first architectures (IndexedDB). Bonus: Playwright and CI/CD.",
      isDemo: true,
      updatedAt: now,
    },
    {
      id: makeUuid(),
      companyName: "Vercel",
      jobTitle: "QA Automation Architect",
      status: "Follow-up",
      dateAdded: addDaysLocalISO(-9),
      dateApplied: addDaysLocalISO(-8),
      followUpDate: addDaysLocalISO(-1), // Overdue follow-up for demonstration
      followUpCompleted: false,
      followUpNotes: "Follow up with hiring manager on take-home Playwright repo.",
      location: "Remote (US)",
      workMode: "Remote",
      employmentType: "Full-time",
      salaryRange: "$160,000 - $185,000",
      currency: "USD",
      companyWebsite: "https://vercel.com",
      jobUrl: "https://vercel.com/careers",
      recruiterName: "Marcus Vance",
      recruiterEmail: "mvance@vercel.example",
      priority: "High",
      skillsRequired: ["Playwright", "TypeScript", "Next.js", "CI/CD", "GitHub Actions"],
      personalNotes: "Submitted take-home suite with 98% coverage.",
      jobDescription:
        "Join Vercel to scale end-to-end testing with Playwright, TypeScript, Next.js, and GitHub Actions CI/CD pipelines.",
      isDemo: true,
      updatedAt: now,
    },
    {
      id: makeUuid(),
      companyName: "Notion",
      jobTitle: "Frontend Software Engineer",
      status: "Applied",
      dateAdded: addDaysLocalISO(-5),
      dateApplied: addDaysLocalISO(-4),
      followUpDate: addDaysLocalISO(5),
      followUpCompleted: false,
      location: "New York, NY",
      workMode: "Hybrid",
      employmentType: "Full-time",
      salaryRange: "$165,000 - $195,000",
      currency: "USD",
      companyWebsite: "https://notion.so",
      jobUrl: "https://notion.so/careers",
      recruiterName: "Hannah Park",
      priority: "Medium",
      skillsRequired: ["React", "TypeScript", "Accessibility", "Design Systems"],
      personalNotes: "Applied via referral from college alum.",
      jobDescription:
        "Build rich collaborative document interfaces using React, TypeScript, WCAG Accessibility, and Design Systems.",
      isDemo: true,
      updatedAt: now,
    },
    {
      id: makeUuid(),
      companyName: "Raycast",
      jobTitle: "Design Engineer",
      status: "Offer",
      dateAdded: addDaysLocalISO(-21),
      dateApplied: addDaysLocalISO(-20),
      followUpDate: addDaysLocalISO(3),
      followUpCompleted: true,
      followUpNotes: "Received written offer details; reviewing equity terms.",
      interviewDate: addDaysLocalISO(-3),
      interviewTime: "11:00",
      interviewRound: "Final Founders Chat",
      interviewType: "Final",
      interviewOutcome: "Offer",
      location: "London / Remote",
      workMode: "Remote",
      employmentType: "Full-time",
      salaryRange: "$155,000 - $175,000",
      currency: "USD",
      companyWebsite: "https://raycast.com",
      recruiterName: "Thomas Wright",
      priority: "High",
      skillsRequired: ["React", "TypeScript", "Tailwind CSS", "Performance Optimization"],
      personalNotes: "Offer received! Deadline to respond is next Friday.",
      isDemo: true,
      updatedAt: now,
    },
    {
      id: makeUuid(),
      companyName: "Figma",
      jobTitle: "Software Engineer, Quality",
      status: "Wishlist",
      dateAdded: addDaysLocalISO(-2),
      location: "San Francisco, CA",
      workMode: "Hybrid",
      employmentType: "Full-time",
      salaryRange: "$170,000 - $200,000",
      currency: "USD",
      companyWebsite: "https://figma.com",
      jobUrl: "https://figma.com/careers",
      priority: "Medium",
      skillsRequired: ["TypeScript", "Playwright", "Node.js", "Docker"],
      personalNotes: "Tailor resume to highlight WebGL/canvas testing experience.",
      isDemo: true,
      updatedAt: now,
    },
    {
      id: makeUuid(),
      companyName: "Stripe",
      jobTitle: "Full Stack Engineer, Billing",
      status: "Rejected",
      dateAdded: addDaysLocalISO(-18),
      dateApplied: addDaysLocalISO(-17),
      location: "Seattle, WA",
      workMode: "On-site",
      employmentType: "Full-time",
      salaryRange: "$160,000 - $190,000",
      currency: "USD",
      priority: "Low",
      skillsRequired: ["Ruby", "TypeScript", "React", "PostgreSQL"],
      personalNotes: "Role closed due to internal transfer. Reapply in Q2.",
      isDemo: true,
      updatedAt: now,
    },
  ];
}

export function createDemoActivities(jobs: JobApplication[] = []): ActivityLog[] {
  const now = Date.now();
  return [
    {
      id: makeUuid(),
      type: "interview_scheduled",
      jobId: jobs[0]?.id,
      companyName: "Linear Labs",
      jobTitle: "Senior Product Engineer",
      description: "Scheduled Round 2 System Design interview with Linear Labs",
      timestamp: new Date(now - 2 * 3600 * 1000).toISOString(),
    },
    {
      id: makeUuid(),
      type: "offer_received",
      jobId: jobs[3]?.id,
      companyName: "Raycast",
      jobTitle: "Design Engineer",
      description: "Received formal job offer from Raycast",
      timestamp: new Date(now - 26 * 3600 * 1000).toISOString(),
    },
    {
      id: makeUuid(),
      type: "status_updated",
      jobId: jobs[1]?.id,
      companyName: "Vercel",
      jobTitle: "QA Automation Architect",
      description: "Moved Vercel application to Follow-up stage",
      timestamp: new Date(now - 48 * 3600 * 1000).toISOString(),
    },
    {
      id: makeUuid(),
      type: "job_added",
      jobId: jobs[4]?.id,
      companyName: "Figma",
      jobTitle: "Software Engineer, Quality",
      description: "Saved Figma — Software Engineer, Quality to Wishlist",
      timestamp: new Date(now - 72 * 3600 * 1000).toISOString(),
    },
  ];
}
