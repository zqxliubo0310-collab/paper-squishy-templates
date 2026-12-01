import { amountMatches, normalizeCurrency } from "./money";
import { productMatches } from "./product";
import { verifyWebhookSignature } from "./signature";
import { createDownloadToken, expiryFromTtl, verifyDownloadToken } from "./token";
import {
  downloadUrlForToken,
  loadPaymentConfig,
  missingFulfillmentConfig,
  type PaymentConfig,
} from "./config";
import { defaultMailer, type Mailer } from "./email";
import { defaultStore, type FulfillmentStore, type InboxRecord } from "./store";

export type WebhookOutcome =
  | "fulfilled"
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

export async function handleWaffoWebhook(input: {
  rawBody: string;
  signature: string;
  now?: number;
  config?: PaymentConfig;
  store?: FulfillmentStore;
  mailer?: Mailer;
}): Promise<WebhookResult> {
  const now = input.now ?? Date.now();
  const config = input.config ?? loadPaymentConfig();
  const store = input.store ?? defaultStore(config);
  const mailer = input.mailer ?? defaultMailer(config);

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

  const missing = missingFulfillmentConfig(config);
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

  const product = productMatches(data, config.productId);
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
  const email = typeof data.buyerEmail === "string" ? data.buyerEmail.trim() : "";
  if (!orderId || !email || !email.includes("@")) {
    return { httpStatus: 200, outcome: "rejected", reason: "missing_buyer" };
  }

  const existing = await store.getInbox(event.eventType, event.eventId);
  if (existing?.status === "fulfilled") {
    return { httpStatus: 200, outcome: "duplicate", reason: "already_fulfilled" };
  }

  const pending: InboxRecord = {
    eventType: event.eventType,
    eventId: event.eventId,
    orderId,
    email,
    status: "pending",
    updatedAt: new Date(now).toISOString(),
  };

  if (!existing) {
    const claim = await store.claimInbox(pending);
    if (claim === "exists") {
      const again = await store.getInbox(event.eventType, event.eventId);
      if (again?.status === "fulfilled") {
        return { httpStatus: 200, outcome: "duplicate", reason: "already_fulfilled" };
      }
    }
  }

  if (await store.isRevoked(orderId)) {
    return { httpStatus: 200, outcome: "rejected", reason: "revoked" };
  }

  const exp = expiryFromTtl(config.downloadTtlSeconds, now);
  const token = createDownloadToken({ orderId, email, exp }, config.downloadSecret);
  const downloadUrl = downloadUrlForToken(config, token);

  try {
    await mailer.sendDownloadEmail({
      to: email,
      downloadUrl,
      expiresAt: new Date(exp * 1000),
      orderId,
    });
  } catch {
    return { httpStatus: 503, outcome: "fulfillment_failed", reason: "email_failed" };
  }

  await store.markFulfilled({ ...pending, status: "fulfilled" });
  return { httpStatus: 200, outcome: "fulfilled" };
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
        ? "This download link has expired. If you just purchased the pack, check whether a newer email arrived, or contact support once a contact address is published."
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

export function inspectDownloadToken(input: {
  token: string;
  now?: number;
  config?: PaymentConfig;
}): { ok: true; email: string; orderId: string; exp: number } | { ok: false; reason: string } {
  const config = input.config ?? loadPaymentConfig();
  if (!config.downloadSecret) return { ok: false, reason: "not_configured" };
  const check = verifyDownloadToken(
    input.token,
    config.downloadSecret,
    Math.floor((input.now ?? Date.now()) / 1000),
  );
  if (!check.ok) return { ok: false, reason: check.reason };
  return {
    ok: true,
    email: check.payload.email,
    orderId: check.payload.orderId,
    exp: check.payload.exp,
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
  const inspected = inspectDownloadToken({ token: input.token, now: input.now, config });
  if (!inspected.ok) {
    const message =
      inspected.reason === "expired"
        ? "This download link has expired. If you just purchased the pack, check whether a newer email arrived."
        : inspected.reason === "not_configured"
          ? "Downloads are not configured yet."
          : "This download link is not valid.";
    return { ok: false, reason: inspected.reason, message };
  }
  if (await store.isRevoked(inspected.orderId)) {
    return { ok: false, reason: "revoked", message: "This download is no longer available." };
  }
  return inspected;
}
