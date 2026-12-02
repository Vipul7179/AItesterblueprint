import { NextResponse } from "next/server";
import {
  checkAndRecordResetRateLimit,
  extractClientIp,
} from "@/lib/security/rateLimiter";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const GENERIC_RESET_MESSAGE =
  "If an account exists for that email, a password reset link has been sent.";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Authentication service is not configured." },
      { status: 503 }
    );
  }

  let body: {
    email?: unknown;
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
  const turnstileToken =
    typeof body.turnstileToken === "string" ? body.turnstileToken : null;

  if (!email) {
    return NextResponse.json(
      { error: "Email address is required." },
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

  const rateLimit = await checkAndRecordResetRateLimit(email, ip);
  if (!rateLimit.allowed) {
    const retryAfter = Math.max(1, rateLimit.retryAfterSeconds);
    return NextResponse.json(
      {
        error: `Please wait ${retryAfter} seconds before requesting another password reset.`,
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

  const origin = new URL(request.url).origin;
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/auth/reset-password`,
  });

  if (error?.status === 429) {
    return NextResponse.json(
      {
        error:
          "Too many password reset requests. Please wait a minute and try again.",
        retryAfterSeconds: 60,
      },
      {
        status: 429,
        headers: {
          "Retry-After": "60",
          "Cache-Control": "no-store",
        },
      }
    );
  }

  // Always return a generic success response to prevent user enumeration.
  return NextResponse.json(
    { message: GENERIC_RESET_MESSAGE },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
