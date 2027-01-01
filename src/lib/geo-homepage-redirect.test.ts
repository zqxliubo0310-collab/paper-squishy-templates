import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  LANG_COOKIE,
  hasEnglishLangPreference,
  isEnglishHomepagePath,
  isNaverBlogReferrer,
  koreanHomepageLocation,
  languageCookieAction,
  languagePreferenceSetCookie,
  shouldRedirectHomepageToKo,
  isSameSiteKoreanReferrer,
} from "./geo-homepage-redirect.ts";
import { languageSwitchHref } from "./i18n.ts";

function decide(overrides: {
  pathname?: string;
  search?: string;
  country?: string | null;
  referer?: string | null;
  cookieHeader?: string | null;
  requestUrl?: string | null;
}) {
  return shouldRedirectHomepageToKo({
    pathname: overrides.pathname ?? "/",
    searchParams: new URLSearchParams((overrides.search ?? "").replace(/^\?/, "")),
    country: overrides.country,
    referer: overrides.referer,
    cookieHeader: overrides.cookieHeader,
    requestUrl: overrides.requestUrl,
  });
}

describe("shouldRedirectHomepageToKo", () => {
  it("redirects the English homepage for a KR country header", () => {
    assert.equal(decide({ country: "KR" }), true);
    assert.equal(decide({ country: "kr" }), true);
    assert.equal(decide({ country: " KR " }), true);
  });

  it("redirects the English homepage for a Naver blog referrer", () => {
    assert.equal(decide({ referer: "https://blog.naver.com/someone/123" }), true);
    assert.equal(decide({ referer: "https://m.blog.naver.com/someone/123" }), true);
    assert.equal(decide({ referer: "http://blog.naver.com/" }), true);
  });

  it("redirects when both KR and a Naver referrer are present", () => {
    assert.equal(
      decide({ country: "KR", referer: "https://blog.naver.com/someone/123" }),
      true,
    );
  });

  it("does not redirect other countries without a Naver referrer", () => {
    assert.equal(decide({ country: "US" }), false);
    assert.equal(decide({ country: "JP" }), false);
    assert.equal(decide({ country: "SG" }), false);
    assert.equal(decide({}), false);
  });

  it("does not redirect any path other than /", () => {
    for (const pathname of [
      "/templates/christmas/",
      "/how-to-make-a-paper-squishy/",
      "/ko/",
      "/ko",
      "/ko/templates/christmas/",
      "/christmas-pack/",
    ]) {
      assert.equal(decide({ pathname, country: "KR", referer: "https://blog.naver.com/x" }), false);
    }
  });

  it("does not redirect when the visitor chose English via query, cookie, or Korean page", () => {
    assert.equal(decide({ country: "KR", search: "?lang=en" }), false);
    assert.equal(decide({ country: "KR", cookieHeader: `${LANG_COOKIE}=en` }), false);
    assert.equal(
      decide({
        country: "KR",
        referer: "https://papersquishytemplates.com/ko/",
        requestUrl: "https://papersquishytemplates.com/",
      }),
      false,
    );
    assert.equal(
      decide({
        referer: "https://blog.naver.com/someone/123",
        cookieHeader: `other=1; ${LANG_COOKIE}=en; sid=abc`,
      }),
      false,
    );
  });

  it("still redirects / when lang=ko is in the query (preference cleared)", () => {
    assert.equal(decide({ country: "KR", search: "?lang=ko" }), true);
    assert.equal(
      decide({ country: "KR", search: "?lang=ko", cookieHeader: `${LANG_COOKIE}=en` }),
      true,
    );
  });

  it("does not treat lookalike referrers as Naver blog hosts", () => {
    assert.equal(isNaverBlogReferrer("https://evil.com/?q=blog.naver.com"), false);
    assert.equal(isNaverBlogReferrer("https://blog.naver.com.evil.com/"), false);
    assert.equal(isNaverBlogReferrer("https://notblog.naver.com/"), false);
    assert.equal(isNaverBlogReferrer("https://blog.naver.com.cdn.cloudflare.net/"), false);
    assert.equal(isNaverBlogReferrer("not a url"), false);
    assert.equal(isNaverBlogReferrer(""), false);
    assert.equal(isNaverBlogReferrer(null), false);
  });
});

describe("koreanHomepageLocation", () => {
  it("preserves the incoming query string", () => {
    assert.equal(koreanHomepageLocation(""), "/ko/");
    assert.equal(koreanHomepageLocation("?utm_source=naver"), "/ko/?utm_source=naver");
    assert.equal(koreanHomepageLocation("utm_source=naver"), "/ko/?utm_source=naver");
  });
});

describe("language preference helpers", () => {
  it("recognizes only the English homepage path", () => {
    assert.equal(isEnglishHomepagePath("/"), true);
    assert.equal(isEnglishHomepagePath(""), true);
    assert.equal(isEnglishHomepagePath("/ko/"), false);
  });

  it("maps ?lang= to a cookie action", () => {
    assert.equal(languageCookieAction(new URLSearchParams("lang=en")), "en");
    assert.equal(languageCookieAction(new URLSearchParams("lang=ko")), "clear");
    assert.equal(languageCookieAction(new URLSearchParams("utm=1")), null);
  });

  it("sets the English cookie when a Korean page switches to the English homepage", () => {
    assert.equal(
      languageCookieAction(new URLSearchParams(), {
        pathname: "/",
        referer: "https://papersquishytemplates.com/ko/templates/food/",
        requestUrl: "https://papersquishytemplates.com/",
      }),
      "en",
    );
    assert.equal(
      isSameSiteKoreanReferrer(
        "https://papersquishytemplates.com/ko/",
        "https://papersquishytemplates.com/",
      ),
      true,
    );
  });

  it("builds a short-lived Secure cookie", () => {
    const set = languagePreferenceSetCookie("en");
    assert.match(set, new RegExp(`^${LANG_COOKIE}=en;`));
    assert.match(set, /Max-Age=604800/);
    assert.match(set, /SameSite=Lax/);
    assert.match(set, /Secure/);
    assert.match(set, /HttpOnly/);
    const clear = languagePreferenceSetCookie("clear");
    assert.match(clear, /Max-Age=0/);
  });

  it("lets ?lang=en win over an empty cookie header", () => {
    assert.equal(hasEnglishLangPreference(new URLSearchParams("lang=en"), null), true);
  });
});

describe("languageSwitchHref", () => {
  it("uses clean homepage paths without a lang query", () => {
    assert.equal(languageSwitchHref("/"), "/");
    assert.equal(languageSwitchHref("/ko/"), "/ko/");
    assert.equal(languageSwitchHref("/ko"), "/ko/");
    assert.equal(languageSwitchHref("/templates/christmas/"), "/templates/christmas/");
    assert.equal(languageSwitchHref("/ko/templates/christmas/"), "/ko/templates/christmas/");
  });
});
