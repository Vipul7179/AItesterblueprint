import { NextResponse } from "next/server";
import {
  checkLoginRateLimit,
  clearLoginFailures,
  extractClientIp,
  recordLoginFailure,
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
        `Too many login attempts. Please try again in ${retryAfter} seconds.`,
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
  const turnstileToken =
    typeof body.turnstileToken === "string" ? body.turnstileToken : null;

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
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

  const rateLimit = await checkLoginRateLimit(email, ip);
  if (!rateLimit.allowed) {
    return tooManyRequestsResponse(rateLimit.retryAfterSeconds);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (error.status === 429) {
      return tooManyRequestsResponse(
        60,
        "Too many authentication requests. Please wait a minute and try again."
      );
    }

    const lowered = error.message.toLowerCase();
    if (lowered.includes("email not confirmed")) {
      return NextResponse.json(
        {
          error:
            "Please verify your email address before signing in. Check your inbox for the confirmation link.",
        },
        { status: 403 }
      );
    }

    const failureState = await recordLoginFailure(email, ip);
    if (!failureState.allowed) {
      return tooManyRequestsResponse(failureState.retryAfterSeconds);
    }

    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  await clearLoginFailures(email);

  let destination = "/dashboard";
  if (data.user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("onboarding_completed")
      .eq("id", data.user.id)
      .maybeSingle();

    if (profile && !profile.onboarding_completed) {
      destination = "/onboarding";
    }
  }

  return NextResponse.json(
    { destination },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
