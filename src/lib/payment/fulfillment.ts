import { amountMatches, normalizeCurrency } from "./money";
import { productMatches } from "./product";
import { verifyWebhookSignature } from "./signature";
import { createDownloadToken, expiryFromTtl, verifyDownloadToken } from "./token";
import { emailsMatch, normalizeEmail } from "./emails";
import {
  downloadUrlForToken,
  loadPaymentConfig,
  missingCheckoutConfig,
  missingWebhookConfig,
  thanksUrlForRef,
  type PaymentConfig,
} from "./config";
import { defaultStore, type FulfillmentStore, type InboxRecord, type PaidOrderRecord } from "./store";
import {
  collectOrderAliases,
  createCheckoutRef,
  createWaffoApiClient,
  extractCheckoutRef,
  officialOrderIds,
  remoteOrderQualifies,
  type RemoteOrder,
  type WaffoClient,
} from "./waffo-api";

export type WebhookOutcome =
  | "recorded"
  | "duplicate"
  | "ignored"
  | "rejected"
  | "invalid_signature"
  | "not_configured"
  | "fulfillment_failed";

export type WebhookResult = {
  httpStatus: number;
  outcome: WebhookOutcome;
  reason?: string;
};

export type WaffoEvent = {
  eventType: string;
  eventId: string;
  mode?: string;
  storeId?: string;
  data?: Record<string, unknown>;
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function safeJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function parseWaffoEvent(rawBody: string): WaffoEvent | null {
  try {
    const parsed = JSON.parse(rawBody) as Record<string, unknown>;
    if (typeof parsed.eventType !== "string" || typeof parsed.eventId !== "string") {
      return null;
    }
    return {
      eventType: parsed.eventType,
      eventId: parsed.eventId,
      mode: typeof parsed.mode === "string" ? parsed.mode : undefined,
      storeId: typeof parsed.storeId === "string" ? parsed.storeId : undefined,
      data: asRecord(parsed.data),
    };
  } catch {
    return null;
  }
}

async function persistPaidOrder(
  store: FulfillmentStore,
  record: PaidOrderRecord,
): Promise<void> {
  await store.putPaidOrder({ ...record, status: "paid", paidAt: record.paidAt ?? new Date().toISOString() });
}

function issueToken(
  config: PaymentConfig,
  order: { orderId: string; email: string },
  now: number,
): { token: string; downloadUrl: string; expiresAt: string } {
  const exp = expiryFromTtl(config.downloadTtlSeconds, now);
  const token = createDownloadToken(
    { orderId: order.orderId, email: order.email, exp },
    config.downloadSecret,
  );
  return {
    token,
    downloadUrl: downloadUrlForToken(config, token),
    expiresAt: new Date(exp * 1000).toISOString(),
  };
}

export async function handleWaffoWebhook(input: {
  rawBody: string;
  signature: string;
  now?: number;
  config?: PaymentConfig;
  store?: FulfillmentStore;
}): Promise<WebhookResult> {
  const now = input.now ?? Date.now();
  const config = input.config ?? loadPaymentConfig();
  const store = input.store ?? defaultStore(config);

  if (!config.webhookPublicKey) {
    return { httpStatus: 503, outcome: "not_configured", reason: "WAFFO_WEBHOOK_PUBLIC_KEY" };
  }

  const signature = verifyWebhookSignature(
    input.rawBody,
    input.signature,
    config.webhookPublicKey,
    now,
  );
  if (!signature.ok) {
    return { httpStatus: 401, outcome: "invalid_signature", reason: signature.reason };
  }

  const event = parseWaffoEvent(input.rawBody);
  if (!event) {
    return { httpStatus: 400, outcome: "rejected", reason: "malformed_event" };
  }

  const eventMode = event.mode === "test" ? "test" : "prod";
  if (eventMode !== config.mode) {
    return {
      httpStatus: 200,
      outcome: "ignored",
      reason: eventMode === "test" ? "test_event_in_prod" : "prod_event_in_test",
    };
  }

  if (config.storeId && event.storeId && event.storeId !== config.storeId) {
    return { httpStatus: 200, outcome: "ignored", reason: "wrong_store" };
  }

  if (event.eventType === "refund.succeeded" || event.eventType === "refund.failed") {
    const orderId = typeof event.data?.orderId === "string" ? event.data.orderId : "";
    if (orderId && event.eventType === "refund.succeeded") {
      await store.markRevoked(orderId);
    }
    return { httpStatus: 200, outcome: "ignored", reason: event.eventType };
  }

  if (event.eventType !== "order.completed") {
    return { httpStatus: 200, outcome: "ignored", reason: "unhandled_event" };
  }

  const missing = missingWebhookConfig(config);
  if (missing.length) {
    return { httpStatus: 503, outcome: "not_configured", reason: missing.join(",") };
  }

  const data = event.data ?? {};
  if (data.orderStatus && data.orderStatus !== "completed") {
    return { httpStatus: 200, outcome: "rejected", reason: "order_not_completed" };
  }
  if (data.paymentStatus && data.paymentStatus !== "succeeded") {
    return { httpStatus: 200, outcome: "rejected", reason: "payment_not_succeeded" };
  }

  const ref = extractCheckoutRef(data);
  if (!ref) {
    return { httpStatus: 200, outcome: "rejected", reason: "unknown_checkout_ref" };
  }
  const checkout = await store.getRef(ref);
  if (!checkout) {
    return { httpStatus: 200, outcome: "rejected", reason: "unknown_checkout_ref" };
  }

  const product = productMatches(data, config.productId, config.expectedProductName);
  if (!product.ok) {
    return { httpStatus: 200, outcome: "rejected", reason: product.reason };
  }

  if (!amountMatches(data, config.expectedAmountCents, config.expectedCurrency)) {
    const currency = normalizeCurrency(data.currency);
    return {
      httpStatus: 200,
      outcome: "rejected",
      reason: currency !== config.expectedCurrency ? "wrong_currency" : "wrong_amount",
    };
  }

  const orderId = typeof data.orderId === "string" ? data.orderId : "";
  const email = typeof data.buyerEmail === "string" ? normalizeEmail(data.buyerEmail) : "";
  if (!orderId || !email || !email.includes("@")) {
    return { httpStatus: 200, outcome: "rejected", reason: "missing_buyer" };
  }

  const existing = await store.getInbox(event.eventType, event.eventId);
  if (existing?.status === "recorded") {
    return { httpStatus: 200, outcome: "duplicate", reason: "already_recorded" };
  }

  const pending: InboxRecord = {
    eventType: event.eventType,
    eventId: event.eventId,
    orderId,
    email,
    ref,
    status: "pending",
    updatedAt: new Date(now).toISOString(),
  };

  if (!existing) {
    const claim = await store.claimInbox(pending);
    if (claim === "exists") {
      const again = await store.getInbox(event.eventType, event.eventId);
      if (again?.status === "recorded") {
        return { httpStatus: 200, outcome: "duplicate", reason: "already_recorded" };
      }
    }
  }

  await persistPaidOrder(store, {
    status: "paid",
    ref,
    orderId,
    email,
    eventId: event.eventId,
    source: "webhook",
    createdAt: pending.updatedAt,
    paidAt: pending.updatedAt,
    aliases: officialOrderIds(
      { orderId, ref, eventId: event.eventId },
      collectOrderAliases(safeJson(input.rawBody), event, data),
    ),
  });
  await store.markInboxRecorded({ ...pending, status: "recorded" });
  return { httpStatus: 200, outcome: "recorded" };
}

export async function startCheckout(input: {
  now?: number;
  config?: PaymentConfig;
  store?: FulfillmentStore;
  waffo?: WaffoClient;
}): Promise<{ ok: true; checkoutUrl: string; ref: string } | { ok: false; status: number; reason: string }> {
  const config = input.config ?? loadPaymentConfig();
  const missing = missingCheckoutConfig(config);
  if (missing.length) {
    return { ok: false, status: 503, reason: `not_configured:${missing.join(",")}` };
  }
  if (!config.siteOrigin.startsWith("https://") && !config.siteOrigin.includes("localhost")) {
    return { ok: false, status: 503, reason: "success_url_must_be_https" };
  }
  const store = input.store ?? defaultStore(config);
  const waffo = input.waffo ?? createWaffoApiClient(config);
  const ref = createCheckoutRef();
  const createdAt = new Date(input.now ?? Date.now()).toISOString();
  await store.putCheckoutRef(ref, { status: "pending", ref, source: "checkout", createdAt });
  try {
    const session = await waffo.createCheckoutSession({
      productId: config.productId,
      currency: config.expectedCurrency,
      successUrl: thanksUrlForRef(config, ref),
      ref,
    });
    return { ok: true, checkoutUrl: session.checkoutUrl, ref };
  } catch {
    return { ok: false, status: 502, reason: "checkout_session_failed" };
  }
}

export type PurchaseStatus =
  | { status: "paid"; downloadUrl: string; expiresAt: string; orderId: string; ref?: string }
  | { status: "pending" }
  | { status: "unknown" }
  | { status: "revoked" };

async function tokenForPaidRecord(
  store: FulfillmentStore,
  config: PaymentConfig,
  record: PaidOrderRecord,
  now: number,
): Promise<PurchaseStatus> {
  if (record.status !== "paid" || !record.orderId || !record.email) return { status: "pending" };
  if (await store.isRevoked(record.orderId)) return { status: "revoked" };
  const issued = issueToken(config, { orderId: record.orderId, email: record.email }, now);
  return {
    status: "paid",
    downloadUrl: issued.downloadUrl,
    expiresAt: issued.expiresAt,
    orderId: record.orderId,
    ref: record.ref || undefined,
  };
}

async function recordRemoteOrder(
  store: FulfillmentStore,
  config: PaymentConfig,
  order: RemoteOrder,
  fallbackRef: string,
  now: number,
): Promise<PaidOrderRecord | null> {
  if (!remoteOrderQualifies(order, config)) return null;
  const record: PaidOrderRecord = {
    status: "paid",
    ref: order.ref || fallbackRef,
    orderId: order.orderId,
    email: normalizeEmail(order.email),
    source: "graphql",
    createdAt: new Date(now).toISOString(),
    paidAt: new Date(now).toISOString(),
    aliases: officialOrderIds(
      { orderId: order.orderId, ref: order.ref || fallbackRef, aliases: order.aliases },
    ),
  };
  await persistPaidOrder(store, record);
  return record;
}

export async function claimByRef(input: {
  ref: string;
  now?: number;
  config?: PaymentConfig;
  store?: FulfillmentStore;
  waffo?: WaffoClient;
}): Promise<PurchaseStatus> {
  const ref = input.ref.trim();
  if (!ref) return { status: "unknown" };
  const now = input.now ?? Date.now();
  const config = input.config ?? loadPaymentConfig();
  if (!config.downloadSecret) return { status: "unknown" };
  const store = input.store ?? defaultStore(config);
  const existing = await store.getRef(ref);
  if (existing?.status === "paid") {
    return tokenForPaidRecord(store, config, existing, now);
  }
  const waffo = input.waffo ?? createWaffoApiClient(config);
  try {
    const remote = await waffo.findCompletedOrderByRef(ref);
    if (remote) {
      const recorded = await recordRemoteOrder(store, config, remote, ref, now);
      if (recorded) return tokenForPaidRecord(store, config, recorded, now);
    }
  } catch {
    // Webhook remains the source of truth; a lookup failure just keeps the page polling.
  }
  return { status: "pending" };
}

export async function claimByOrderAndEmail(input: {
  orderId: string;
  email: string;
  now?: number;
  config?: PaymentConfig;
  store?: FulfillmentStore;
  waffo?: WaffoClient;
}): Promise<PurchaseStatus> {
  const orderId = input.orderId.trim();
  const email = normalizeEmail(input.email);
  if (!orderId || !email.includes("@")) return { status: "unknown" };
  const now = input.now ?? Date.now();
  const config = input.config ?? loadPaymentConfig();
  if (!config.downloadSecret) return { status: "unknown" };
  const store = input.store ?? defaultStore(config);

  const existing = (await store.getOrder(orderId)) ?? (await store.getRef(orderId));
  if (existing?.status === "paid" && existing.email && emailsMatch(existing.email, email)) {
    return tokenForPaidRecord(store, config, existing, now);
  }

  const waffo = input.waffo ?? createWaffoApiClient(config);
  try {
    const remote =
      (await waffo.findCompletedOrderById(orderId)) ??
      (await waffo.findCompletedOrderByRef(orderId));
    if (remote && emailsMatch(remote.email, email)) {
      const recorded = await recordRemoteOrder(
        store,
        config,
        { ...remote, aliases: officialOrderIds(remote, [orderId, ...(remote.aliases ?? [])]) },
        existing?.ref ?? remote.ref ?? "",
        now,
      );
      if (recorded) return tokenForPaidRecord(store, config, recorded, now);
    }
  } catch {
    // Same generic response whether the order is missing or the lookup failed.
  }
  return { status: "unknown" };
}

export type DownloadResult =
  | {
      ok: true;
      stream: ReadableStream<Uint8Array> | Buffer;
      contentType: string;
      filename: string;
      email: string;
      orderId: string;
    }
  | { ok: false; status: number; reason: string; message: string };

export async function fulfillDownload(input: {
  token: string;
  now?: number;
  config?: PaymentConfig;
  store?: FulfillmentStore;
}): Promise<DownloadResult> {
  const config = input.config ?? loadPaymentConfig();
  const store = input.store ?? defaultStore(config);
  const nowSeconds = Math.floor((input.now ?? Date.now()) / 1000);

  if (!config.downloadSecret) {
    return {
      ok: false,
      status: 503,
      reason: "not_configured",
      message: "Downloads are not configured yet.",
    };
  }

  const check = verifyDownloadToken(input.token, config.downloadSecret, nowSeconds);
  if (!check.ok) {
    const message =
      check.reason === "expired"
        ? "This download link has expired. You can recover it from the thank-you page with your order id and checkout email."
        : "This download link is not valid.";
    return { ok: false, status: 403, reason: check.reason, message };
  }

  if (await store.isRevoked(check.payload.orderId)) {
    return {
      ok: false,
      status: 403,
      reason: "revoked",
      message: "This download is no longer available.",
    };
  }

  const pack = await store.getPack();
  if (!pack) {
    return {
      ok: false,
      status: 503,
      reason: "pack_missing",
      message: "The pack file is not available yet. Please try again later.",
    };
  }

  return {
    ok: true,
    stream: pack.stream,
    contentType: pack.contentType,
    filename: pack.filename,
    email: check.payload.email,
    orderId: check.payload.orderId,
  };
}

export async function authorizeDownload(input: {
  token: string;
  now?: number;
  config?: PaymentConfig;
  store?: FulfillmentStore;
}): Promise<{ ok: true; email: string; orderId: string; exp: number } | { ok: false; reason: string; message: string }> {
  const config = input.config ?? loadPaymentConfig();
  const store = input.store ?? defaultStore(config);
  if (!config.downloadSecret) {
    return { ok: false, reason: "not_configured", message: "Downloads are not configured yet." };
  }
  const check = verifyDownloadToken(
    input.token,
    config.downloadSecret,
    Math.floor((input.now ?? Date.now()) / 1000),
  );
  if (!check.ok) {
    const message =
      check.reason === "expired"
        ? "This download link has expired. You can recover it from the thank-you page with your order id and checkout email."
        : check.reason === "not_configured"
          ? "Downloads are not configured yet."
          : "This download link is not valid.";
    return { ok: false, reason: check.reason, message };
  }
  if (await store.isRevoked(check.payload.orderId)) {
    return { ok: false, reason: "revoked", message: "This download is no longer available." };
  }
  return { ok: true, email: check.payload.email, orderId: check.payload.orderId, exp: check.payload.exp };
}
