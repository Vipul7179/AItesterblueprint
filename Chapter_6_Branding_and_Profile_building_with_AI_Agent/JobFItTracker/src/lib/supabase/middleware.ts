import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "./env";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/applications",
  "/job-board",
  "/follow-ups",
  "/calendar",
  "/analytics",
  "/resumes",
  "/settings",
  "/onboarding",
  "/fit-analyzer",
];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const pathname = request.nextUrl.pathname;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isGuest = request.cookies.get("jobfit_guest")?.value === "1";

  if (!isSupabaseConfigured()) {
    if (isProtected && !(isGuest && pathname !== "/onboarding")) {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      url.searchParams.set("auth", "signin");
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )!;

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isProtected && !user) {
    // Allow Guest Mode on workspace routes (except account onboarding)
    if (isGuest && pathname !== "/onboarding") {
      return supabaseResponse;
    }
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.searchParams.set("auth", "signin");
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
