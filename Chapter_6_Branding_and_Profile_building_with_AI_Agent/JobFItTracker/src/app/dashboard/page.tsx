import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { JobFitTrackerApp } from "@/components/JobFitTrackerApp";

export default async function DashboardPage() {
  await requireAuthenticatedUser();
  return <JobFitTrackerApp initialSection="dashboard" />;
}
