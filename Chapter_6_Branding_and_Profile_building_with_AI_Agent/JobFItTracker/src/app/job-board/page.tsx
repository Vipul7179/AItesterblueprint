import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { JobFitTrackerApp } from "@/components/JobFitTrackerApp";

export default async function JobBoardPage() {
  await requireAuthenticatedUser();
  return <JobFitTrackerApp initialSection="board" />;
}
