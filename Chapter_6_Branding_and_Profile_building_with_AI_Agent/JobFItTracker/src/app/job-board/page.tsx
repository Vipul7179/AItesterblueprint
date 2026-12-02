import type { Metadata } from "next";
import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { JobFitTrackerApp } from "@/components/JobFitTrackerApp";
import { PRIVATE_NOINDEX_METADATA } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: "Job Board",
  ...PRIVATE_NOINDEX_METADATA,
};

export default async function JobBoardPage() {
  await requireAuthenticatedUser();
  return <JobFitTrackerApp initialSection="board" />;
}
