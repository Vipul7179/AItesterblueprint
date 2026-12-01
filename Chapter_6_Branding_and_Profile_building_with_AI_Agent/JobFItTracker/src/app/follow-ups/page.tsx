import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { JobFitTrackerApp } from "@/components/JobFitTrackerApp";

export default async function FollowUpsPage() {
  await requireAuthenticatedUser();
  return <JobFitTrackerApp initialSection="followups" />;
}
