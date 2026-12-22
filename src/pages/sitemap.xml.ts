import type { APIRoute } from "astro";
import { absoluteUrl } from "../config";
import {
  counterpartPath,
  hasKoreanCounterpart,
  indexedPathsEn,
  indexedPathsKo,
} from "../lib/i18n";

const pages = [...indexedPathsEn, ...indexedPathsKo];

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function alternateLinks(path: string): string {
  if (!hasKoreanCounterpart(path)) return "";
  const en = escapeXml(absoluteUrl(counterpartPath(path, "en")));
  const ko = escapeXml(absoluteUrl(counterpartPath(path, "ko")));
  return [
    `    <xhtml:link rel="alternate" hreflang="en" href="${en}" />`,
    `    <xhtml:link rel="alternate" hreflang="ko" href="${ko}" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${en}" />`,
  ].join("\n");
}

export const GET: APIRoute = () => {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages
  .map((path) => {
    const alts = alternateLinks(path);
    return `  <url>
    <loc>${escapeXml(absoluteUrl(path))}</loc>
    <changefreq>weekly</changefreq>${alts ? `\n${alts}` : ""}
  </url>`;
  })
  .join("\n")}
</urlset>
`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
