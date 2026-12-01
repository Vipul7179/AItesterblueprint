import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { JobFitTrackerApp } from "@/components/JobFitTrackerApp";

export default async function AnalyticsPage() {
  await requireAuthenticatedUser();
  return <JobFitTrackerApp initialSection="analytics" />;
}
