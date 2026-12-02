import { NextResponse } from "next/server";
import {
  checkAndRecordSignupRateLimit,
  extractClientIp,
} from "@/lib/security/rateLimiter";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

function tooManyRequestsResponse(retryAfterSeconds: number, message?: string) {
  const retryAfter = Math.max(1, retryAfterSeconds);
  return NextResponse.json(
    {
      error:
        message ??
        `Too many signup attempts. Please try again in ${retryAfter} seconds.`,
      retryAfterSeconds: retryAfter,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfter),
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Authentication service is not configured." },
      { status: 503 }
    );
  }

  let body: {
    email?: unknown;
    password?: unknown;
    fullName?: unknown;
    turnstileToken?: unknown;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const fullName =
    typeof body.fullName === "string" ? body.fullName.trim() : "";
  const turnstileToken =
    typeof body.turnstileToken === "string" ? body.turnstileToken : null;

  if (!email || !password || !fullName) {
    return NextResponse.json(
      { error: "Full name, email, and password are required." },
      { status: 400 }
    );
  }

  const ip = extractClientIp(request.headers);

  const turnstileResult = await verifyTurnstileToken(turnstileToken, ip);
  if (!turnstileResult.valid) {
    return NextResponse.json(
      {
        error:
          turnstileResult.errorMessage ??
          "Verification failed. Please try again.",
      },
      { status: 400 }
    );
  }

  const rateLimit = await checkAndRecordSignupRateLimit(email, ip);
  if (!rateLimit.allowed) {
    return tooManyRequestsResponse(rateLimit.retryAfterSeconds);
  }

  const origin = new URL(request.url).origin;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/onboarding`,
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    if (error.status === 429) {
      return tooManyRequestsResponse(
        60,
        "Too many signup requests. Please wait a minute and try again."
      );
    }

    return NextResponse.json(
      { error: error.message || "Unable to create account." },
      { status: error.status && error.status >= 400 ? error.status : 400 }
    );
  }

  if (data.user && data.user.identities && data.user.identities.length === 0) {
    return NextResponse.json(
      {
        error: "An account with this email already exists. Please sign in instead.",
      },
      { status: 409, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { hasSession: Boolean(data.session) },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
