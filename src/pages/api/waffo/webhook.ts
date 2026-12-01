import type { APIRoute } from "astro";
import { handleWaffoWebhook } from "../../../lib/payment/fulfillment";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const rawBody = await request.text();
  const signature = request.headers.get("x-waffo-signature") ?? "";
  const result = await handleWaffoWebhook({ rawBody, signature });
  return new Response(
    JSON.stringify({
      ok: result.httpStatus < 400,
      outcome: result.outcome,
      reason: result.reason ?? null,
    }),
    {
      status: result.httpStatus,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    },
  );
};
