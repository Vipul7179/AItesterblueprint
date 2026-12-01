import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { JobFitTrackerApp } from "@/components/JobFitTrackerApp";

export default async function ApplicationsPage() {
  await requireAuthenticatedUser();
  return <JobFitTrackerApp initialSection="applications" />;
}
