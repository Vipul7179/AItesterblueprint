import type { Metadata } from "next";
import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { JobTrackerProvider } from "@/hooks/useJobTracker";
import { OnboardingView } from "@/components/onboarding/OnboardingView";
import { PRIVATE_NOINDEX_METADATA } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: "Onboarding",
  ...PRIVATE_NOINDEX_METADATA,
};

export default async function OnboardingPage() {
  await requireAuthenticatedUser({ allowGuest: false });
  return (
    <JobTrackerProvider>
      <OnboardingView />
    </JobTrackerProvider>
  );
}
