import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { JobFitTrackerApp } from "@/components/JobFitTrackerApp";

export default async function ResumesPage() {
  await requireAuthenticatedUser();
  return <JobFitTrackerApp initialSection="resumes" />;
}
