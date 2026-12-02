import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { NotFoundView } from "@/components/errors/NotFoundView";

export default async function NotFound() {
  let isAuthenticated = false;
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isAuthenticated = Boolean(user);
    } catch {
      isAuthenticated = false;
    }
  }

  const cookieStore = await cookies();
  const isGuest = cookieStore.get("jobfit_guest")?.value === "1";

  return (
    <NotFoundView
      isAuthenticatedInitial={isAuthenticated}
      isGuestInitial={isGuest}
    />
  );
}
