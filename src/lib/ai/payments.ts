import { amountMatches, normalizeCurrency } from "../payment/money";
import { productMatches } from "../payment/product";
import { emailsMatch, normalizeEmail } from "../payment/emails";
import { loadPaymentConfig, parseWaffoMode, type PaymentConfig } from "../payment/config";
import { createCheckoutRef, createWaffoApiClient, type WaffoClient } from "../payment/waffo-api";
import { defaultStore, type FulfillmentStore, type PaidOrderRecord } from "../payment/store";
import { AI_CREDIT_TTL_MS, aiThanksPath } from "../../data/ai-designer";
import { loadAiConfig, type AiRuntimeConfig } from "./config";
import { aiPackDefinition, aiPackProductId, aiPackProductName, parseAiPackId, type AiPackId } from "./packs";
import { defaultAiStore, type AiStore } from "./store";

export function aiCheckoutEnabled(ai: AiRuntimeConfig = loadAiConfig()): boolean {
  return ai.purchaseEnabled;
}

export async function startAiCheckout(input: {
  pack: AiPackId;
  walletId: string;
  lang: "en" | "ko";
  payment?: PaymentConfig;
  store?: FulfillmentStore;
  aiStore?: AiStore;
  waffo?: WaffoClient;
  now?: number;
}): Promise<{ ok: true; checkoutUrl: string; ref: string } | { ok: false; status: number; reason: string }> {
  const ai = loadAiConfig();
  if (!ai.purchaseEnabled) return { ok: false, status: 503, reason: "ai_purchase_disabled" };
  const pack = aiPackDefinition(input.pack);
  const productId = aiPackProductId(input.pack);
  const payment = input.payment ?? loadPaymentConfig();
  if (!payment.merchantId || !payment.privateKey || !productId) {
    return { ok: false, status: 503, reason: "not_configured" };
  }
  if (!payment.siteOrigin.startsWith("https://") && !payment.siteOrigin.includes("localhost")) {
    return { ok: false, status: 503, reason: "success_url_must_be_https" };
  }
  const store = input.store ?? defaultStore(payment);
  const aiStore = input.aiStore ?? defaultAiStore(ai);
  const waffo = input.waffo ?? createWaffoApiClient({ ...payment, productId });
  const ref = createCheckoutRef();
  const createdAt = new Date(input.now ?? Date.now()).toISOString();
  await store.putCheckoutRef(ref, {
    status: "pending",
    ref,
    source: "checkout",
    createdAt,
    pack: input.pack,
  });
  await aiStore.putCheckout({
    ref,
    walletId: input.walletId,
    pack: input.pack,
    lang: input.lang,
    createdAt: input.now ?? Date.now(),
  });
  try {
    const session = await waffo.createCheckoutSession({
      productId,
      currency: "USD",
      successUrl: `${payment.siteOrigin}${aiThanksPath(input.lang)}?ref=${encodeURIComponent(ref)}`,
      ref,
    });
    return { ok: true, checkoutUrl: session.checkoutUrl, ref };
  } catch {
    return { ok: false, status: 502, reason: "checkout_session_failed" };
  }
}

export async function fulfillAiPaidOrder(input: {
  ref: string;
  orderId: string;
  email: string;
  data: Record<string, unknown>;
  store: FulfillmentStore;
  aiStore?: AiStore;
  payment?: PaymentConfig;
  now?: number;
}): Promise<{ ok: true; credits: number; duplicate: boolean } | { ok: false; reason: string; httpStatus: number }> {
  const checkout = await input.store.getRef(input.ref);
  const packId = parseAiPackId(checkout?.pack);
  if (!checkout || !packId) return { ok: false, reason: "not_ai_order", httpStatus: 200 };
  const pack = aiPackDefinition(packId);
  const productId = aiPackProductId(packId);
  const productName = aiPackProductName(packId);
  if (!productId) return { ok: false, reason: pack.productIdEnv, httpStatus: 503 };
  const product = productMatches(input.data, productId, productName);
  if (!product.ok) return { ok: false, reason: product.reason ?? "wrong_product", httpStatus: 200 };
  if (!amountMatches(input.data, pack.amountCents, "USD")) {
    const currency = normalizeCurrency(input.data.currency);
    return { ok: false, reason: currency !== "USD" ? "wrong_currency" : "wrong_amount", httpStatus: 200 };
  }
  const email = normalizeEmail(input.email);
  if (!input.orderId || !email.includes("@")) return { ok: false, reason: "missing_buyer", httpStatus: 200 };

  const ai = loadAiConfig();
  const aiStore = input.aiStore ?? defaultAiStore(ai);
  const claimed = await aiStore.claimGrant(ai.mode, input.orderId);
  const aiCheckout = await aiStore.getCheckout(input.ref);
  const walletId = aiCheckout?.walletId;
  if (!walletId) return { ok: false, reason: "missing_wallet", httpStatus: 200 };

  if (claimed) {
    await aiStore.grantCredits({
      walletId,
      orderId: input.orderId,
      credits: pack.credits,
      expiresAt: (input.now ?? Date.now()) + AI_CREDIT_TTL_MS,
    });
    await aiStore.bindOrderWallet(input.orderId, walletId, email);
    await aiStore.appendLedger({
      id: `led_${input.orderId}`,
      walletId,
      type: "grant",
      amount: pack.credits,
      ref: input.ref,
      orderId: input.orderId,
      createdAt: input.now ?? Date.now(),
    });
  }

  const paid: PaidOrderRecord = {
    status: "paid",
    ref: input.ref,
    orderId: input.orderId,
    email,
    source: "webhook",
    createdAt: new Date(input.now ?? Date.now()).toISOString(),
    paidAt: new Date(input.now ?? Date.now()).toISOString(),
    pack: packId,
  };
  await input.store.putPaidOrder(paid);
  const wallet = await aiStore.getWallet(walletId);
  return { ok: true, credits: wallet?.credits ?? pack.credits, duplicate: !claimed };
}

export async function restoreAiCredits(input: {
  orderId: string;
  email: string;
  store?: FulfillmentStore;
  aiStore?: AiStore;
}): Promise<{ ok: true; walletId: string; credits: number } | { ok: false }> {
  const payment = loadPaymentConfig();
  const store = input.store ?? defaultStore(payment);
  const aiStore = input.aiStore ?? defaultAiStore(loadAiConfig());
  const orderId = input.orderId.trim();
  const email = normalizeEmail(input.email);
  if (!orderId || !email.includes("@")) return { ok: false };
  const record = (await store.getOrder(orderId)) ?? (await store.getRef(orderId));
  if (!record || record.status !== "paid" || !parseAiPackId(record.pack) || !record.email) return { ok: false };
  if (!emailsMatch(record.email, email)) return { ok: false };
  const walletId =
    (await aiStore.findWalletByOrder(record.orderId || orderId, email)) ??
    (record.ref ? (await aiStore.getCheckout(record.ref))?.walletId : null);
  if (!walletId) return { ok: false };
  const wallet = await aiStore.getWallet(walletId);
  return { ok: true, walletId, credits: wallet?.credits ?? 0 };
}

export function isAiCheckoutPack(pack: unknown): boolean {
  return Boolean(parseAiPackId(pack));
}

export { parseWaffoMode };
