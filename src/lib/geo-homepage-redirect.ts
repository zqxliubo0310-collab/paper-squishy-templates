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

export function publicRequestUrl(request: Request): string {
  const url = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwardedHost) url.host = forwardedHost;
  if (forwardedProto) url.protocol = `${forwardedProto}:`;
  return url.toString();
}

function refererPath(refererHeader: string | null | undefined, requestUrl: string | null | undefined): string | null {
  if (!refererHeader || !requestUrl) return null;
  try {
    const referer = new URL(refererHeader);
    const current = new URL(requestUrl);
    if (referer.origin !== current.origin) return null;
    return referer.pathname;
  } catch {
    return null;
  }
}

export function isSameSiteKoreanReferrer(
  refererHeader: string | null | undefined,
  requestUrl: string | null | undefined,
): boolean {
  const path = refererPath(refererHeader, requestUrl);
  return path === "/ko" || path === "/ko/" || Boolean(path?.startsWith("/ko/"));
}

export function isSameSiteEnglishReferrer(
  refererHeader: string | null | undefined,
  requestUrl: string | null | undefined,
): boolean {
  const path = refererPath(refererHeader, requestUrl);
  if (!path) return false;
  return path !== "/ko" && path !== "/ko/" && !path.startsWith("/ko/");
}

export function hasEnglishLangPreference(
  searchParams: URLSearchParams,
  cookieHeader: string | null | undefined,
  refererHeader?: string | null,
  requestUrl?: string | null,
): boolean {
  const lang = searchParams.get("lang");
  if (lang === "en") return true;
  if (lang === "ko") return false;
  if (isSameSiteKoreanReferrer(refererHeader, requestUrl)) return true;
  return parseCookieHeader(cookieHeader)[LANG_COOKIE] === "en";
}

export function shouldRedirectHomepageToKo(input: {
  pathname: string;
  searchParams: URLSearchParams;
  country: string | null | undefined;
  referer: string | null | undefined;
  cookieHeader: string | null | undefined;
  requestUrl?: string | null;
}): boolean {
  if (!isEnglishHomepagePath(input.pathname)) return false;
  if (hasEnglishLangPreference(input.searchParams, input.cookieHeader, input.referer, input.requestUrl)) {
    return false;
  }
  const country = (input.country ?? "").trim().toUpperCase();
  if (country === "KR") return true;
  return isNaverBlogReferrer(input.referer);
}

/** Keep the incoming query string, e.g. `?utm_source=naver`. */
export function koreanHomepageLocation(search: string): string {
  const query = search.startsWith("?") ? search : search ? `?${search}` : "";
  return `/ko/${query}`;
}

/** Set or clear the English preference cookie from `?lang=` or a same-site language switch. */
export function languageCookieAction(
  searchParams: URLSearchParams,
  input: {
    pathname?: string;
    referer?: string | null;
    requestUrl?: string | null;
  } = {},
): "en" | "clear" | null {
  const lang = searchParams.get("lang");
  if (lang === "en") return "en";
  if (lang === "ko") return "clear";
  if (isEnglishHomepagePath(input.pathname ?? "") && isSameSiteKoreanReferrer(input.referer, input.requestUrl)) {
    return "en";
  }
  if (isKoreanHomepagePath(input.pathname ?? "") && isSameSiteEnglishReferrer(input.referer, input.requestUrl)) {
    return "clear";
  }
  return null;
}

export function languagePreferenceSetCookie(action: "en" | "clear"): string {
  const attrs = "Path=/; SameSite=Lax; Secure; HttpOnly";
  if (action === "clear") {
    return `${LANG_COOKIE}=; ${attrs}; Max-Age=0`;
  }
  return `${LANG_COOKIE}=en; ${attrs}; Max-Age=${LANG_COOKIE_MAX_AGE_SECONDS}`;
}
