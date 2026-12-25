const ADSENSE_CLIENT_REGEX = /^ca-pub-\d{10,20}$/;

/** Returns the validated Google AdSense client ID (`ca-pub-...`) or null if unset/invalid. */
export function getAdSenseClientId(): string | null {
  const raw = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim() ?? "";
  return ADSENSE_CLIENT_REGEX.test(raw) ? raw : null;
}

/** Named ad slot env IDs configured by the site owner in AdSense. */
export const AD_SLOTS = {
  vacanciesTop: process.env.NEXT_PUBLIC_ADSENSE_SLOT_VACANCIES_TOP?.trim() || null,
  vacancyDetail: process.env.NEXT_PUBLIC_ADSENSE_SLOT_VACANCY_DETAIL?.trim() || null,
  blogTop: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BLOG_TOP?.trim() || null,
  blogInArticle: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BLOG_IN_ARTICLE?.trim() || null,
} as const;

export function isAdUnitEnabled(slotId: string | null | undefined): boolean {
  return Boolean(getAdSenseClientId() && slotId && /^\d{6,20}$/.test(slotId.trim()));
}

const ADSENSE_EXACT_ENABLED_PATHS = new Set(["/vacancies", "/blog"]);
const ADSENSE_ENABLED_PREFIXES = ["/vacancies/", "/blog/"] as const;

/**
 * Returns true ONLY on `/vacancies`, `/vacancies/[slug]`, `/blog`, and `/blog/[slug]`.
 * Homepage `/`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-service`,
 * `/charges-refund`, `/courses`, `/rates`, `/for-schools`, `/request-tutor`,
 * `/login`, `/register`, `/tutor/*`, `/admin/*`, and error/download routes return false.
 */
export function isAdSenseEnabledPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const normalized = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  if (ADSENSE_EXACT_ENABLED_PATHS.has(normalized)) return true;
  return ADSENSE_ENABLED_PREFIXES.some(
    (prefix) => normalized.startsWith(prefix) && normalized.length > prefix.length,
  );
}

/** Builds the standard IAB `ads.txt` entry required by Google AdSense. */
export function buildAdsTxtContent(clientId = getAdSenseClientId()): string | null {
  if (!clientId) return null;
  const publisherId = clientId.replace(/^ca-/, "");
  return `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`;
}
