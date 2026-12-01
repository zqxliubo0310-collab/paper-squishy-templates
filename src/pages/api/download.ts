import type { APIRoute } from "astro";
import { fulfillDownload } from "../../lib/payment/fulfillment";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const token = url.searchParams.get("token") ?? "";
  const result = await fulfillDownload({ token });
  if (!result.ok) {
    return new Response(result.message, {
      status: result.status,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  return new Response(result.stream, {
    status: 200,
    headers: {
      "Content-Type": result.contentType || "application/zip",
      "Content-Disposition": `attachment; filename="${result.filename}"`,
      "Cache-Control": "no-store",
    },
  });
};
