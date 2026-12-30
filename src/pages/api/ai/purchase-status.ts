import type { APIRoute } from "astro";
import { loadPaymentConfig } from "../../../lib/payment/config";
import { defaultStore } from "../../../lib/payment/store";
import { parseAiPackId, aiPackDefinition } from "../../../lib/ai/packs";
import { loadAiConfig } from "../../../lib/ai/config";
import { defaultAiStore } from "../../../lib/ai/store";
import { publicWalletView, readWalletId } from "../../../lib/ai/wallet";

export const prerender = false;

export const GET: APIRoute = async ({ request, url }) => {
  const ref = (url.searchParams.get("ref") ?? "").trim();
  const payment = loadPaymentConfig();
  const store = defaultStore(payment);
  const record = ref ? await store.getRef(ref) : null;
  const packId = parseAiPackId(record?.pack);
  if (!record || !packId) {
    return new Response(JSON.stringify({ status: "unknown" }), {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  if (record.status !== "paid") {
    return new Response(JSON.stringify({ status: "pending" }), {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  const ai = loadAiConfig();
  const aiStore = defaultAiStore(ai);
  const walletId = readWalletId(request, ai);
  const wallet = walletId ? await aiStore.getWallet(walletId) : null;
  return new Response(
    JSON.stringify({
      status: "paid",
      creditsAdded: aiPackDefinition(packId).credits,
      orderId: record.orderId ?? "",
      ...(wallet ? publicWalletView(wallet) : {}),
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    },
  );
};
