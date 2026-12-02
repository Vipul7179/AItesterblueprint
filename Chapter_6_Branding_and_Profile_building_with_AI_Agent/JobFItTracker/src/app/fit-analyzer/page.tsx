import type { Metadata } from "next";
import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { JobFitTrackerApp } from "@/components/JobFitTrackerApp";
import { PRIVATE_NOINDEX_METADATA } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: "Smart Job Fit Analyzer",
  ...PRIVATE_NOINDEX_METADATA,
};

export default async function FitAnalyzerPage() {
  await requireAuthenticatedUser();
  return <JobFitTrackerApp initialSection="fit-analyzer" />;
}
