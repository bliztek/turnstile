import type { VerifyCaptchaOptions, TurnstileVerificationResponse } from "./types";

const CLOUDFLARE_SITEVERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export async function verifyCaptcha({
  token,
  secretKey,
  endpoint = CLOUDFLARE_SITEVERIFY_URL,
  idempotencyKey,
}: VerifyCaptchaOptions): Promise<TurnstileVerificationResponse> {
  if (!token || !token.trim()) {
    return {
      success: false,
      "error-codes": ["missing-input-response"],
    };
  }

  if (!secretKey || !secretKey.trim()) {
    return {
      success: false,
      "error-codes": ["missing-input-secret"],
    };
  }

  const body: Record<string, string> = {
    secret: secretKey,
    response: token,
  };

  if (idempotencyKey) {
    body.idempotency_key = idempotencyKey;
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return {
        success: false,
        "error-codes": [`http-error-${response.status}`],
      };
    }

    return (await response.json()) as TurnstileVerificationResponse;
  } catch {
    return {
      success: false,
      "error-codes": ["network-error"],
    };
  }
}
