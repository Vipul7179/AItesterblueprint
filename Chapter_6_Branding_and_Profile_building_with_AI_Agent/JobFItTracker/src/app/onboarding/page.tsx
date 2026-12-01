import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { JobTrackerProvider } from "@/hooks/useJobTracker";
import { OnboardingView } from "@/components/onboarding/OnboardingView";

export default async function OnboardingPage() {
  await requireAuthenticatedUser();
  return (
    <JobTrackerProvider>
      <OnboardingView />
    </JobTrackerProvider>
  );
}
