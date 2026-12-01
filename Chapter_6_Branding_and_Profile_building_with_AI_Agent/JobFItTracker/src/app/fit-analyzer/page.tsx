import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { JobFitTrackerApp } from "@/components/JobFitTrackerApp";

export default async function FitAnalyzerPage() {
  await requireAuthenticatedUser();
  return <JobFitTrackerApp initialSection="fit-analyzer" />;
}
