import { defineMiddleware } from "astro:middleware";
import {
  isEnglishHomepagePath,
  isKoreanHomepagePath,
  koreanHomepageLocation,
  languageCookieAction,
  languagePreferenceSetCookie,
  publicRequestUrl,
  shouldRedirectHomepageToKo,
} from "./lib/geo-homepage-redirect";

/**
 * Request-time homepage redirect. This only runs for on-demand routes;
 * the English and Korean homepages are opted out of prerendering so
 * country and Referer headers can be read here.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  const url = new URL(context.request.url);
  const { pathname, search, searchParams } = url;
  const isHomepage = isEnglishHomepagePath(pathname) || isKoreanHomepagePath(pathname);

  if (!isHomepage) {
    return next();
  }

  const referer = context.request.headers.get("referer");
  const requestUrl = publicRequestUrl(context.request);
  const cookieAction = languageCookieAction(searchParams, { pathname, referer, requestUrl });

  if (
    shouldRedirectHomepageToKo({
      pathname,
      searchParams,
      country: context.request.headers.get("x-vercel-ip-country"),
      referer,
      cookieHeader: context.request.headers.get("cookie"),
      requestUrl,
    })
  ) {
    const headers = new Headers({
      Location: koreanHomepageLocation(search),
      "Cache-Control": "private, no-store",
      "Vercel-CDN-Cache-Control": "no-store",
      Vary: "x-vercel-ip-country, Referer",
    });
    if (cookieAction) {
      headers.set("Set-Cookie", languagePreferenceSetCookie(cookieAction));
    }
    return new Response(null, { status: 307, headers });
  }

  const response = await next();
  const headers = new Headers(response.headers);
  headers.append("Vary", "x-vercel-ip-country, Referer");
  headers.set("Cache-Control", "private, no-store");
  headers.set("Vercel-CDN-Cache-Control", "no-store");
  if (cookieAction) {
    headers.append("Set-Cookie", languagePreferenceSetCookie(cookieAction));
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
});
