import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { JobTrackerProvider } from "@/hooks/useJobTracker";
import { OnboardingView } from "@/components/onboarding/OnboardingView";

export default async function OnboardingPage() {
  await requireAuthenticatedUser({ allowGuest: false });
  return (
    <JobTrackerProvider>
      <OnboardingView />
    </JobTrackerProvider>
  );
}
