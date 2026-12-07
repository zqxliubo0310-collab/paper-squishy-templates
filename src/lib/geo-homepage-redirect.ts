/** Preference cookie set when a visitor explicitly chooses English. */
export const LANG_COOKIE = "pst_lang";
export const LANG_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

const NAVER_BLOG_HOSTS = new Set(["blog.naver.com", "m.blog.naver.com"]);

export function isEnglishHomepagePath(pathname: string): boolean {
  return pathname === "/" || pathname === "";
}

/** Korean homepage, with or without a trailing slash. */
export function isKoreanHomepagePath(pathname: string): boolean {
  return pathname === "/ko" || pathname === "/ko/";
}

/**
 * True when the Referer hostname is a Naver blog host.
 * Parses the URL so path-only lookalikes and other domains cannot match.
 */
export function isNaverBlogReferrer(refererHeader: string | null | undefined): boolean {
  if (!refererHeader) return false;
  try {
    const host = new URL(refererHeader).hostname.toLowerCase();
    return NAVER_BLOG_HOSTS.has(host);
  } catch {
    return false;
  }
}

export function parseCookieHeader(header: string | null | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (!key) continue;
    const raw = part.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(raw);
    } catch {
      out[key] = raw;
    }
  }
  return out;
}

export function hasEnglishLangPreference(
  searchParams: URLSearchParams,
  cookieHeader: string | null | undefined,
): boolean {
  const lang = searchParams.get("lang");
  if (lang === "en") return true;
  if (lang === "ko") return false;
  return parseCookieHeader(cookieHeader)[LANG_COOKIE] === "en";
}

export function shouldRedirectHomepageToKo(input: {
  pathname: string;
  searchParams: URLSearchParams;
  country: string | null | undefined;
  referer: string | null | undefined;
  cookieHeader: string | null | undefined;
}): boolean {
  if (!isEnglishHomepagePath(input.pathname)) return false;
  if (hasEnglishLangPreference(input.searchParams, input.cookieHeader)) return false;
  const country = (input.country ?? "").trim().toUpperCase();
  if (country === "KR") return true;
  return isNaverBlogReferrer(input.referer);
}

/** Keep the incoming query string, e.g. `?utm_source=naver`. */
export function koreanHomepageLocation(search: string): string {
  const query = search.startsWith("?") ? search : search ? `?${search}` : "";
  return `/ko/${query}`;
}

/** Set or clear the English preference cookie from a `?lang=` flag. */
export function languageCookieAction(
  searchParams: URLSearchParams,
): "en" | "clear" | null {
  const lang = searchParams.get("lang");
  if (lang === "en") return "en";
  if (lang === "ko") return "clear";
  return null;
}

export function languagePreferenceSetCookie(action: "en" | "clear"): string {
  const attrs = "Path=/; SameSite=Lax; Secure; HttpOnly";
  if (action === "clear") {
    return `${LANG_COOKIE}=; ${attrs}; Max-Age=0`;
  }
  return `${LANG_COOKIE}=en; ${attrs}; Max-Age=${LANG_COOKIE_MAX_AGE_SECONDS}`;
}
