import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Don't auto-generate AGENTS.md/CLAUDE.md on every dev/build run.
  agentRules: false,
  // The dev-tools badge sits bottom-left, right on top of the sidebar's
  // Sign Out link on every admin/tutor page — turn it off locally.
  devIndicators: false,
  // firebase-admin's auth module pulls in jwks-rsa -> jose, which ships a
  // pure-ESM build; bundling it into the serverless function output (the
  // Turbopack production build default) breaks with "require() of ES
  // Module ... not supported" at runtime. Marking firebase-admin alone
  // external isn't enough — Turbopack still traces and bundles its
  // transitive deps unless they're listed too, so jwks-rsa (and its own
  // jose dependency) need to be external as well. Only surfaced on a
  // real Vercel deploy hitting adminAuth.verifyIdToken/verifySessionCookie
  // — local dev and `next build` alone don't exercise this path the same way.
  serverExternalPackages: ["firebase-admin", "jwks-rsa", "jose"],
  // Default Server Action body limit is 1MB, which the CV (up to 5MB)
  // and profile photo (up to 3MB) uploads in onboarding.ts exceed
  // before even reaching that code's own size validation.
  experimental: {
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
  async redirects() {
    return [
      {
        source: "/price",
        destination: "/rates",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true") {
      return [];
    }
    const projectId =
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ||
      process.env.FIREBASE_ADMIN_PROJECT_ID?.trim();
    if (!projectId) return [];
    return [
      {
        source: "/__/auth/:path*",
        destination: `https://${projectId}.firebaseapp.com/__/auth/:path*`,
      },
      {
        source: "/__/firebase/init.json",
        destination: `https://${projectId}.firebaseapp.com/__/firebase/init.json`,
      },
    ];
  },
  async headers() {
    const isProd = process.env.NODE_ENV === "production";
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"} https://apis.google.com https://accounts.google.com https://www.gstatic.com https://www.google.com https://pagead2.googlesyndication.com https://partner.googleadservices.com https://tpc.googlesyndication.com https://googleads.g.doubleclick.net https://adservice.google.com https://fundingchoicesmessages.google.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob: https:",
      `connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com https://apis.google.com https://accounts.google.com https://firebaseinstallations.googleapis.com https://*.firebaseapp.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://adservice.google.com https://fundingchoicesmessages.google.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google${isProd ? "" : " http://127.0.0.1:* http://localhost:* ws://127.0.0.1:* ws://localhost:*"}`,
      "frame-src 'self' https://accounts.google.com https://*.firebaseapp.com https://*.firebaseio.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://fundingchoicesmessages.google.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://www.google.com",
    ].join("; ");

    return [
      {
        source: "/((?!__/auth).*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Content-Security-Policy", value: csp },
          ...(isProd
            ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]
            : []),
        ],
      },
      {
        source: "/__/auth/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
