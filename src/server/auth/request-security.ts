import type { NextRequest } from "next/server";

function parseOrigin(value: string | null): string | null {
  if (!value || value === "null") return null;
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

function collectAllowedOrigins(request: Pick<NextRequest, "headers" | "url">): Set<string> {
  const allowed = new Set<string>();

  const requestOrigin = parseOrigin(request.url);
  if (requestOrigin) allowed.add(requestOrigin);

  const siteOrigin = parseOrigin(process.env.NEXT_PUBLIC_SITE_URL ?? null);
  if (siteOrigin) allowed.add(siteOrigin);

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || request.headers.get("host")?.split(",")[0]?.trim();
  if (host && /^[a-z0-9.-]+(?::\d{1,5})?$/i.test(host)) {
    const protoHeader = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
    const fallbackProto = requestOrigin?.startsWith("https://") ? "https" : "http";
    const proto = protoHeader === "https" || protoHeader === "http" ? protoHeader : fallbackProto;
    allowed.add(`${proto}://${host}`);
  }

  return allowed;
}

/**
 * Verifies that a state-changing endpoint request originates from the same site,
 * rejecting cross-site browser requests (Login/Logout CSRF).
 */
export function isSameOriginRequest(request: Pick<NextRequest, "headers" | "url">): boolean {
  const fetchSite = request.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (fetchSite && fetchSite !== "same-origin") {
    return false;
  }

  const originHeader = request.headers.get("origin");
  if (originHeader !== null) {
    const parsedOrigin = parseOrigin(originHeader);
    if (!parsedOrigin) return false;
    return collectAllowedOrigins(request).has(parsedOrigin);
  }

  const refererHeader = request.headers.get("referer");
  if (refererHeader !== null) {
    const parsedReferer = parseOrigin(refererHeader);
    if (!parsedReferer) return false;
    return collectAllowedOrigins(request).has(parsedReferer);
  }

  return true;
}
