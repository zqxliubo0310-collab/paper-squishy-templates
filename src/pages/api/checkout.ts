import type { APIRoute } from "astro";
import { startCheckout } from "../../lib/payment/fulfillment";
import { checkoutPackId, CHRISTMAS_PACK_ID } from "../../lib/payment/products";
import { parseAiPackId } from "../../lib/ai/packs";
import { loadAiConfig } from "../../lib/ai/config";
import { defaultAiStore } from "../../lib/ai/store";
import { ensureWallet, readWalletId, walletSetCookie } from "../../lib/ai/wallet";
import { isKoreanPath } from "../../lib/i18n";

export const prerender = false;

async function readPack(request: Request, url: URL): Promise<string> {
  const fromQuery = url.searchParams.get("pack") ?? "";
  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("application/json")) {
      const body = (await request.json()) as Record<string, unknown>;
      if (typeof body.pack === "string" && body.pack.trim()) return body.pack;
    } else {
      const form = await request.formData();
      const value = form.get("pack");
      if (typeof value === "string" && value.trim()) return value;
    }
  } catch {
    // Fall through to the query string or the default pack.
  }
  return fromQuery;
}

export const POST: APIRoute = async ({ request, url }) => {
  const rawPack = await readPack(request, url);
  const aiPack = parseAiPackId(rawPack);
  if (aiPack) {
    const config = loadAiConfig();
    const store = defaultAiStore(config);
    const ensured = await ensureWallet(store, readWalletId(request, config));
    const referer = request.headers.get("referer") ?? "";
    const lang = referer.includes("/ko/") || isKoreanPath(url.pathname) ? "ko" : "en";
    const result = await startCheckout({ pack: aiPack, walletId: ensured.wallet.id, lang });
    const headers: Record<string, string> = {
      "Cache-Control": "no-store",
      "Set-Cookie": walletSetCookie(config, ensured.wallet.id),
    };
    if (result.ok) {
      return new Response(null, { status: 302, headers: { ...headers, Location: result.checkoutUrl } });
    }
    return new Response(null, {
      status: 303,
      headers: {
        ...headers,
        Location: lang === "ko" ? "/ko/pricing/?checkout=error" : "/pricing/?checkout=error",
      },
    });
  }
  const pack = checkoutPackId(rawPack);
  if (pack === CHRISTMAS_PACK_ID) {
    return new Response(null, {
      status: 303,
      headers: {
        Location: "/christmas-pack/",
        "Cache-Control": "no-store",
      },
    });
  }
  const result = await startCheckout({ pack });
  if (result.ok) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: result.checkoutUrl,
        "Cache-Control": "no-store",
      },
    });
  }
  const referer = request.headers.get("referer") ?? "";
  const errorPath = referer.includes("/ko/") ? "/ko/all-in-one-bundle/?checkout=error" : "/all-in-one-bundle/?checkout=error";
  return new Response(null, {
    status: 303,
    headers: {
      Location: errorPath,
      "Cache-Control": "no-store",
    },
  });
};
