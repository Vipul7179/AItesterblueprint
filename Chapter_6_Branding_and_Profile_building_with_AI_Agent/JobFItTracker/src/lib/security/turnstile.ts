export interface TurnstileVerificationResult {
  valid: boolean;
  errorMessage?: string;
}

export function isTurnstileServerConfigured(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());
}

/**
 * Verifies a Cloudflare Turnstile token server-side via siteverify.
 * Rejects missing, invalid, expired, or already-used tokens when configured.
 */
export async function verifyTurnstileToken(
  token: string | undefined | null,
  remoteIp?: string
): Promise<TurnstileVerificationResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    // Turnstile not configured in environment yet
    return { valid: true };
  }

  if (!token || !token.trim()) {
    return {
      valid: false,
      errorMessage: "Please complete the security verification check.",
    };
  }

  const formData = new URLSearchParams();
  formData.set("secret", secret);
  formData.set("response", token.trim());
  if (remoteIp) {
    formData.set("remoteip", remoteIp);
  }

  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return {
        valid: false,
        errorMessage: "Security verification service unavailable. Please retry.",
      };
    }

    const data = (await res.json()) as {
      success?: boolean;
      "error-codes"?: string[];
    };

    if (!data.success) {
      const codes = data["error-codes"] || [];
      if (codes.includes("timeout-or-duplicate")) {
        return {
          valid: false,
          errorMessage:
            "Security check expired or was already used. Please verify again.",
        };
      }
      return {
        valid: false,
        errorMessage: "Security verification failed. Please try again.",
      };
    }

    return { valid: true };
  } catch {
    return {
      valid: false,
      errorMessage: "Unable to verify security check. Please try again.",
    };
  }
}
