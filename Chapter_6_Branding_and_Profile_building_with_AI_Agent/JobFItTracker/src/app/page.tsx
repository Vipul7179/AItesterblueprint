import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LandingPage } from "@/components/landing/LandingPage";
import type { AuthModalMode } from "@/components/auth/AuthModal";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ auth?: string }>;
}) {
  const params = await searchParams;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("onboarding_completed")
        .eq("id", user.id)
        .maybeSingle();

      if (profile && profile.onboarding_completed === false) {
        redirect("/onboarding");
      }
      redirect("/dashboard");
    }
  }

  const initialAuthMode: AuthModalMode | null =
    params.auth === "signin" || params.auth === "signup"
      ? params.auth
      : null;

  return <LandingPage initialAuthMode={initialAuthMode} />;
}
