import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function requireAuthenticatedUser(options?: {
  allowGuest?: boolean;
}) {
  const allowGuest = options?.allowGuest ?? true;
  const cookieStore = await cookies();
  const isGuestCookie = cookieStore.get("jobfit_guest")?.value === "1";

  if (!isSupabaseConfigured()) {
    if (allowGuest && isGuestCookie) {
      return {
        id: "guest",
        email: "",
        fullName: "Guest User",
        isGuest: true,
      };
    }
    redirect("/?auth=signin");
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    if (allowGuest && isGuestCookie) {
      return {
        id: "guest",
        email: "",
        fullName: "Guest User",
        isGuest: true,
      };
    }
    redirect("/?auth=signin");
  }

  return {
    id: user.id,
    email: user.email || "",
    fullName: (user.user_metadata?.full_name as string | undefined) || "",
    isGuest: false,
  };
}
