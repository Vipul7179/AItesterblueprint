import type { Metadata } from "next";
import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { JobFitTrackerApp } from "@/components/JobFitTrackerApp";
import { PRIVATE_NOINDEX_METADATA } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: "Follow-ups",
  ...PRIVATE_NOINDEX_METADATA,
};

export default async function FollowUpsPage() {
  await requireAuthenticatedUser();
  return <JobFitTrackerApp initialSection="followups" />;
}
