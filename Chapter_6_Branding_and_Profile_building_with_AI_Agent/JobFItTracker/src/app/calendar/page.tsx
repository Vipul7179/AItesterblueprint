import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { JobFitTrackerApp } from "@/components/JobFitTrackerApp";

export default async function CalendarPage() {
  await requireAuthenticatedUser();
  return <JobFitTrackerApp initialSection="calendar" />;
}
