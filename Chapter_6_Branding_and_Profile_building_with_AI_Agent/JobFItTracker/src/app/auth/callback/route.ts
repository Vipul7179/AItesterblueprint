import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const oauthError =
    searchParams.get("error_description") || searchParams.get("error");
  const nextRaw = searchParams.get("next") ?? "/dashboard";
  let next = nextRaw.startsWith("/") ? nextRaw : "/dashboard";

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(`${origin}/?auth=signin`);
  }

  if (oauthError) {
    return NextResponse.redirect(
      `${origin}/?auth=signin&oauth_error=${encodeURIComponent(oauthError)}`
    );
  }

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      if (next === "/dashboard") {
        const { data: profile } = await supabase
          .from("profiles")
          .select("onboarding_completed")
          .eq("id", data.user.id)
          .maybeSingle();

        if (!profile) {
          const fullName =
            (data.user.user_metadata?.full_name as string | undefined) ||
            (data.user.user_metadata?.name as string | undefined) ||
            "";
          await supabase.from("profiles").upsert(
            {
              id: data.user.id,
              display_name: fullName.trim(),
              onboarding_completed: false,
            },
            { onConflict: "id", ignoreDuplicates: true }
          );
          next = "/onboarding";
        } else if (profile.onboarding_completed === false) {
          next = "/onboarding";
        }
      }
      return NextResponse.redirect(`${origin}${next}`);
    }

    if (error) {
      return NextResponse.redirect(
        `${origin}/?auth=signin&oauth_error=${encodeURIComponent(error.message)}`
      );
    }
  }

  return NextResponse.redirect(
    `${origin}/?auth=signin&oauth_error=${encodeURIComponent(
      "Google sign-in could not be completed. Please try again."
    )}`
  );
}
