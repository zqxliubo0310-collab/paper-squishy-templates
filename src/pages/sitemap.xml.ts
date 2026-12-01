import type { APIRoute } from "astro";
import { templates, templatePath } from "../data/templates";
import { absoluteUrl } from "../config";

const pages = [
  "/",
  "/templates/christmas/",
  "/christmas-pack/",
  "/how-to-make-a-paper-squishy/",
  "/terms/",
  "/privacy/",
  ...templates.map((item) => templatePath(item.slug)),
];

export const GET: APIRoute = () => {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (path) => `  <url>
    <loc>${absoluteUrl(path)}</loc>
    <changefreq>weekly</changefreq>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
