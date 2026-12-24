import { absoluteUrl } from "../config";
import { templates, templatePath, templateCategories } from "../data/templates";

export type SiteLang = "en" | "ko";

const bilingualExact = new Set([
  "/",
  "/ko/",
  ...templateCategories.flatMap((item) => [
    `/templates/${item.slug}/`,
    `/ko/templates/${item.slug}/`,
  ]),
  "/christmas-pack/",
  "/ko/christmas-pack/",
  "/how-to-make-a-paper-squishy/",
  "/ko/how-to-make-a-paper-squishy/",
  "/ai-paper-squishy/",
  "/ko/ai-paper-squishy/",
  "/squishy-coloring-pages/",
  "/ko/squishy-coloring-pages/",
  "/squishy-coloring-pages/butter/",
  "/ko/squishy-coloring-pages/butter/",
  ...["food", "animal", "christmas", "cute", "halloween", "fruit", "school"].flatMap((slug) => [
    `/squishy-coloring-pages/${slug}/`,
    `/ko/squishy-coloring-pages/${slug}/`,
  ]),
  "/paper-squishy-simulator/",
  "/ko/paper-squishy-simulator/",
  ...templates.flatMap((item) => [
    templatePath(item.slug),
    `/ko${templatePath(item.slug)}`,
  ]),
]);

/** Map an English path to its Korean counterpart (and reverse). */
export function counterpartPath(path: string, to: SiteLang): string {
  const normalized = normalizePath(path);
  if (to === "ko") {
    if (normalized === "/") return "/ko/";
    if (normalized.startsWith("/ko/")) return normalized;
    return `/ko${normalized}`;
  }
  if (normalized === "/ko" || normalized === "/ko/") return "/";
  if (normalized.startsWith("/ko/")) {
    const rest = normalized.slice(3);
    return rest.startsWith("/") ? rest : `/${rest}`;
  }
  return normalized;
}

export function normalizePath(path: string): string {
  if (!path || path === "/") return "/";
  const withSlash = path.startsWith("/") ? path : `/${path}`;
  return withSlash.endsWith("/") ? withSlash : `${withSlash}/`;
}

/** Query flag so the English/Korean homepage switcher is not bounced by geo redirect. */
export function languageSwitchHref(path: string): string {
  const normalized = normalizePath(path);
  if (normalized === "/") return "/?lang=en";
  if (normalized === "/ko/") return "/ko/?lang=ko";
  return normalized;
}

export function hasKoreanCounterpart(path: string): boolean {
  return bilingualExact.has(normalizePath(path));
}

export function hreflangLinks(path: string): { lang: string; href: string }[] {
  const normalized = normalizePath(path);
  if (!hasKoreanCounterpart(normalized)) return [];
  const en = counterpartPath(normalized, "en");
  const ko = counterpartPath(normalized, "ko");
  return [
    { lang: "en", href: absoluteUrl(en) },
    { lang: "ko", href: absoluteUrl(ko) },
    { lang: "x-default", href: absoluteUrl(en) },
  ];
}

export function isKoreanPath(path: string): boolean {
  const n = normalizePath(path);
  return n === "/ko/" || n.startsWith("/ko/");
}

export const indexedPathsEn = [
  "/",
  ...templateCategories.map((item) => `/templates/${item.slug}/`),
  "/christmas-pack/",
  "/how-to-make-a-paper-squishy/",
  "/ai-paper-squishy/",
  "/squishy-coloring-pages/",
  "/squishy-coloring-pages/butter/",
  ...["food", "animal", "christmas", "cute", "halloween", "fruit", "school"].map(
    (slug) => `/squishy-coloring-pages/${slug}/`,
  ),
  "/paper-squishy-simulator/",
  "/terms/",
  "/privacy/",
  ...templates.map((item) => templatePath(item.slug)),
];

export const indexedPathsKo = [
  "/ko/",
  ...templateCategories.map((item) => `/ko/templates/${item.slug}/`),
  "/ko/christmas-pack/",
  "/ko/how-to-make-a-paper-squishy/",
  "/ko/ai-paper-squishy/",
  "/ko/squishy-coloring-pages/",
  "/ko/squishy-coloring-pages/butter/",
  ...["food", "animal", "christmas", "cute", "halloween", "fruit", "school"].map(
    (slug) => `/ko/squishy-coloring-pages/${slug}/`,
  ),
  "/ko/paper-squishy-simulator/",
  ...templates.map((item) => `/ko${templatePath(item.slug)}`),
];
