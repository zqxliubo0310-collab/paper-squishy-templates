import type { APIRoute } from "astro";
import { loadAiConfig } from "../../../lib/ai/config";
import { defaultAiStore } from "../../../lib/ai/store";
import { ensureWallet, publicWalletView, readWalletId, walletSetCookie } from "../../../lib/ai/wallet";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const config = loadAiConfig();
  const store = defaultAiStore(config);
  const ensured = await ensureWallet(store, readWalletId(request, config));
  return new Response(JSON.stringify({ ok: true, ...publicWalletView(ensured.wallet) }), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Set-Cookie": walletSetCookie(config, ensured.wallet.id),
    },
  });
};
