"use client";

import { usePathname } from "next/navigation";
import { isAdSenseEnabledPath } from "@/lib/ads";

/**
 * Renders the Google AdSense script inside `<head>` strictly on `/vacancies`,
 * `/vacancies/[slug]`, `/blog`, and `/blog/[slug]`, keeping `/`, policy/info pages,
 * auth routes (`/login`, `/register`), downloads, and portals completely ad-free.
 */
export function AdSenseHeadScript({ clientId }: { clientId: string }) {
  const pathname = usePathname();
  if (!isAdSenseEnabledPath(pathname)) {
    return null;
  }

  return (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`}
      crossOrigin="anonymous"
    />
  );
}
