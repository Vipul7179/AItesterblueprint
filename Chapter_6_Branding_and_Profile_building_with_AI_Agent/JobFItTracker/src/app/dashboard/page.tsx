import type { Metadata } from "next";
import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { JobFitTrackerApp } from "@/components/JobFitTrackerApp";
import { PRIVATE_NOINDEX_METADATA } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: "Dashboard",
  ...PRIVATE_NOINDEX_METADATA,
};

export default async function DashboardPage() {
  await requireAuthenticatedUser();
  return <JobFitTrackerApp initialSection="dashboard" />;
}
