import type { APIRoute } from "astro";
import { loadAiConfig } from "../../../lib/ai/config";
import { restoreAiCredits } from "../../../lib/ai/payments";
import { defaultAiStore } from "../../../lib/ai/store";
import { walletSetCookie } from "../../../lib/ai/wallet";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const config = loadAiConfig();
  const store = defaultAiStore(config);
  if (await store.hitRateLimit(`restore:${request.headers.get("x-forwarded-for") ?? "ip"}`, 20, 15 * 60)) {
    return new Response(JSON.stringify({ ok: false, reason: "rate_limited" }), {
      status: 429,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  let orderId = "";
  let email = "";
  try {
    const body = (await request.json()) as Record<string, unknown>;
    orderId = typeof body.orderId === "string" ? body.orderId : "";
    email = typeof body.email === "string" ? body.email : "";
  } catch {
    return new Response(JSON.stringify({ ok: false }), {
      status: 400,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  const restored = await restoreAiCredits({ orderId, email, aiStore: store });
  if (!restored.ok) {
    return new Response(JSON.stringify({ ok: false, reason: "mismatch" }), {
      status: 404,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  return new Response(JSON.stringify({ ok: true, credits: restored.credits }), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Set-Cookie": walletSetCookie(config, restored.walletId),
    },
  });
};
