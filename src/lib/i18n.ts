import { absoluteUrl } from "../config";
import { templates, templatePath } from "../data/templates";

export type SiteLang = "en" | "ko";

const bilingualExact = new Set([
  "/",
  "/ko/",
  "/templates/food/",
  "/ko/templates/food/",
  "/templates/christmas/",
  "/ko/templates/christmas/",
  "/christmas-pack/",
  "/ko/christmas-pack/",
  "/how-to-make-a-paper-squishy/",
  "/ko/how-to-make-a-paper-squishy/",
  "/ai-paper-squishy/",
  "/ko/ai-paper-squishy/",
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
  "/templates/food/",
  "/templates/christmas/",
  "/christmas-pack/",
  "/how-to-make-a-paper-squishy/",
  "/ai-paper-squishy/",
  "/terms/",
  "/privacy/",
  ...templates.map((item) => templatePath(item.slug)),
];

export const indexedPathsKo = [
  "/ko/",
  "/ko/templates/food/",
  "/ko/templates/christmas/",
  "/ko/christmas-pack/",
  "/ko/how-to-make-a-paper-squishy/",
  "/ko/ai-paper-squishy/",
  ...templates.map((item) => `/ko${templatePath(item.slug)}`),
];
