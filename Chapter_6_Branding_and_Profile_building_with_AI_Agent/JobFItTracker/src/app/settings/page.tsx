import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { JobFitTrackerApp } from "@/components/JobFitTrackerApp";

export default async function SettingsPage() {
  await requireAuthenticatedUser();
  return <JobFitTrackerApp initialSection="settings" />;
}
