import type { APIRoute } from "astro";
import { absoluteUrl } from "../config";

export const GET: APIRoute = () => {
  const body = `User-agent: *
Allow: /
Disallow: /download/
Disallow: /api/

Sitemap: ${absoluteUrl("/sitemap.xml")}
`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
