import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function requireAuthenticatedUser() {
  if (!isSupabaseConfigured()) {
    redirect("/?auth=signin");
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/?auth=signin");
  }

  return {
    id: user.id,
    email: user.email || "",
    fullName:
      (user.user_metadata?.full_name as string | undefined) || "",
  };
}
