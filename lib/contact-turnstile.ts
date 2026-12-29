type VerificationResult = "verified" | "rejected" | "unavailable";

export async function verifyEnquiry(token: unknown, secret: string, origin: string): Promise<VerificationResult> {
  if (typeof token !== "string" || token.length === 0 || token.length > 2048) return "rejected";
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!response.ok) return "unavailable";
    const result = await response.json();
    if (result?.success === true && result.action === "contact" && result.hostname === new URL(origin).hostname) {
      return "verified";
    }
    const codes: unknown = result?.["error-codes"];
    if (Array.isArray(codes) && codes.some(code => ["internal-error", "invalid-input-secret", "missing-input-secret"].includes(code))) {
      return "unavailable";
    }
    return "rejected";
  } catch {
    return "unavailable";
  }
}
