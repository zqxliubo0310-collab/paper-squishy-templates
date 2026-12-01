import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { describe, it } from "node:test";
import { amountMatches, moneyToCents } from "./money.ts";
import { signWebhookPayload, verifyWebhookSignature } from "./signature.ts";
import { createDownloadToken, verifyDownloadToken } from "./token.ts";
import { handleWaffoWebhook, fulfillDownload } from "./fulfillment.ts";
import { createMemoryStore } from "./store.ts";
import { createMemoryMailer } from "./email.ts";
import type { PaymentConfig } from "./config.ts";

const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const publicPem = publicKey.export({ type: "spki", format: "pem" }).toString();
const privatePem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();

const config: PaymentConfig = {
  webhookPublicKey: publicPem,
  productId: "PROD_CHRISTMAS_PACK",
  expectedAmountCents: 999,
  expectedCurrency: "USD",
  mode: "prod",
  storeId: "STO_TEST",
  downloadSecret: "test-download-secret-32-chars-long!",
  downloadTtlSeconds: 72 * 60 * 60,
  siteOrigin: "https://paper-squishy-templates.vercel.app",
  resendApiKey: "re_test",
  fromEmail: "Packs <packs@example.com>",
  packFilename: "christmas-complete-pack.zip",
  blobPackPathname: "paid-packs/christmas-complete-pack.zip",
};

function eventBody(overrides: Record<string, unknown> = {}, dataOverrides: Record<string, unknown> = {}) {
  const body = {
    id: "PAY_1",
    timestamp: "2026-12-01T12:00:00.000Z",
    eventType: "order.completed",
    eventId: "PAY_1",
    storeId: "STO_TEST",
    storeName: "Test Store",
    mode: "prod",
    data: {
      orderId: "ORD_1",
      orderStatus: "completed",
      buyerEmail: "buyer@example.com",
      currency: "USD",
      amount: "9.99",
      chargedAmount: "9.99",
      listPrice: { total: "9.99", subtotal: "9.99" },
      productName: "Christmas Complete Pack",
      productMetadata: { productId: "PROD_CHRISTMAS_PACK" },
      paymentId: "PAY_1",
      paymentStatus: "succeeded",
      ...dataOverrides,
    },
    ...overrides,
  };
  return JSON.stringify(body);
}

function signed(rawBody: string, at = Date.now()) {
  return { rawBody, signature: signWebhookPayload(rawBody, privatePem, at), now: at };
}

describe("signature verification", () => {
  it("accepts a valid RSA-SHA256 X-Waffo-Signature", () => {
    const rawBody = eventBody();
    const at = Date.now();
    const header = signWebhookPayload(rawBody, privatePem, at);
    const result = verifyWebhookSignature(rawBody, header, publicPem, at);
    assert.equal(result.ok, true);
  });

  it("rejects a tampered body", () => {
    const rawBody = eventBody();
    const at = Date.now();
    const header = signWebhookPayload(rawBody, privatePem, at);
    const result = verifyWebhookSignature(eventBody({ eventId: "PAY_TAMPERED" }), header, publicPem, at);
    assert.equal(result.ok, false);
    if (!result.ok) assert.equal(result.reason, "mismatch");
  });

  it("rejects a missing or malformed signature header", () => {
    const rawBody = eventBody();
    assert.equal(verifyWebhookSignature(rawBody, "", publicPem).ok, false);
    assert.equal(verifyWebhookSignature(rawBody, "not-a-signature", publicPem).ok, false);
  });

  it("rejects a signature outside the 45-minute window", () => {
    const rawBody = eventBody();
    const at = Date.now();
    const header = signWebhookPayload(rawBody, privatePem, at - 46 * 60 * 1000);
    const result = verifyWebhookSignature(rawBody, header, publicPem, at);
    assert.equal(result.ok, false);
    if (!result.ok) assert.equal(result.reason, "expired");
  });
});

describe("webhook fulfillment", () => {
  it("emails a download link after a valid paid order", async () => {
    const store = createMemoryStore();
    const mailer = createMemoryMailer();
    const result = await handleWaffoWebhook({
      ...signed(eventBody()),
      config,
      store,
      mailer,
    });
    assert.equal(result.outcome, "fulfilled");
    assert.equal(result.httpStatus, 200);
    assert.equal(mailer.sent.length, 1);
    assert.equal(mailer.sent[0]?.to, "buyer@example.com");
    assert.match(mailer.sent[0]?.downloadUrl ?? "", /\/download\/\?token=/);
  });

  it("does not fulfill a request with an invalid signature", async () => {
    const store = createMemoryStore();
    const mailer = createMemoryMailer();
    const rawBody = eventBody();
    const result = await handleWaffoWebhook({
      rawBody,
      signature: "t=1,v1=AAAA",
      now: Date.now(),
      config,
      store,
      mailer,
    });
    assert.equal(result.outcome, "invalid_signature");
    assert.equal(result.httpStatus, 401);
    assert.equal(mailer.sent.length, 0);
  });

  it("rejects the wrong product id and does not email", async () => {
    const store = createMemoryStore();
    const mailer = createMemoryMailer();
    const result = await handleWaffoWebhook({
      ...signed(eventBody({}, { productMetadata: { productId: "PROD_OTHER" } })),
      config,
      store,
      mailer,
    });
    assert.equal(result.outcome, "rejected");
    assert.equal(result.reason, "wrong_product");
    assert.equal(result.httpStatus, 200);
    assert.equal(mailer.sent.length, 0);
  });

  it("rejects a payload with no product id at all", async () => {
    const store = createMemoryStore();
    const mailer = createMemoryMailer();
    const result = await handleWaffoWebhook({
      ...signed(eventBody({}, { productMetadata: {} })),
      config,
      store,
      mailer,
    });
    assert.equal(result.outcome, "rejected");
    assert.equal(result.reason, "product_id_missing_from_payload");
    assert.equal(mailer.sent.length, 0);
  });

  it("rejects the wrong amount or currency", async () => {
    const store = createMemoryStore();
    const mailer = createMemoryMailer();
    const wrongAmount = await handleWaffoWebhook({
      ...signed(eventBody({}, { amount: "19.99", chargedAmount: "19.99", listPrice: { total: "19.99", subtotal: "19.99" } })),
      config,
      store,
      mailer,
    });
    assert.equal(wrongAmount.outcome, "rejected");
    assert.equal(wrongAmount.reason, "wrong_amount");
    assert.equal(mailer.sent.length, 0);

    const wrongCurrency = await handleWaffoWebhook({
      ...signed(eventBody({ eventId: "PAY_2" }, { currency: "EUR" })),
      config,
      store,
      mailer,
    });
    assert.equal(wrongCurrency.outcome, "rejected");
    assert.equal(wrongCurrency.reason, "wrong_currency");
    assert.equal(mailer.sent.length, 0);
  });

  it("accepts 9.99 list price when tax makes chargedAmount higher", async () => {
    const store = createMemoryStore();
    const mailer = createMemoryMailer();
    const result = await handleWaffoWebhook({
      ...signed(eventBody({}, { amount: "10.79", chargedAmount: "10.79", listPrice: { subtotal: "9.99", total: "10.79", taxAmount: "0.80" } })),
      config,
      store,
      mailer,
    });
    assert.equal(result.outcome, "fulfilled");
    assert.equal(mailer.sent.length, 1);
  });

  it("is idempotent when the same event is delivered twice", async () => {
    const store = createMemoryStore();
    const mailer = createMemoryMailer();
    const request = { ...signed(eventBody()), config, store, mailer };
    const first = await handleWaffoWebhook(request);
    const second = await handleWaffoWebhook(request);
    assert.equal(first.outcome, "fulfilled");
    assert.equal(second.outcome, "duplicate");
    assert.equal(second.httpStatus, 200);
    assert.equal(mailer.sent.length, 1);
  });

  it("ignores test-mode events when WAFFO_MODE is prod", async () => {
    const store = createMemoryStore();
    const mailer = createMemoryMailer();
    const result = await handleWaffoWebhook({
      ...signed(eventBody({ mode: "test" })),
      config,
      store,
      mailer,
    });
    assert.equal(result.outcome, "ignored");
    assert.equal(result.reason, "test_event_in_prod");
    assert.equal(mailer.sent.length, 0);
  });

  it("processes test-mode events when WAFFO_MODE is test", async () => {
    const store = createMemoryStore();
    const mailer = createMemoryMailer();
    const result = await handleWaffoWebhook({
      ...signed(eventBody({ mode: "test" })),
      config: { ...config, mode: "test" },
      store,
      mailer,
    });
    assert.equal(result.outcome, "fulfilled");
    assert.equal(mailer.sent.length, 1);
  });
});

describe("download tokens", () => {
  const secret = "test-download-secret-32-chars-long!";
  const now = Math.floor(Date.now() / 1000);

  it("rejects a missing, malformed, or forged token", () => {
    assert.equal(verifyDownloadToken("", secret, now).ok, false);
    assert.equal(verifyDownloadToken("not-a-token", secret, now).ok, false);
    const valid = createDownloadToken({ orderId: "ORD_1", email: "buyer@example.com", exp: now + 60 }, secret);
    const forged = `${valid.split(".")[0]}.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA`;
    const result = verifyDownloadToken(forged, secret, now);
    assert.equal(result.ok, false);
    if (!result.ok) assert.equal(result.reason, "mismatch");
  });

  it("rejects an expired token", () => {
    const token = createDownloadToken({ orderId: "ORD_1", email: "buyer@example.com", exp: now - 1 }, secret);
    const result = verifyDownloadToken(token, secret, now);
    assert.equal(result.ok, false);
    if (!result.ok) assert.equal(result.reason, "expired");
  });

  it("streams the pack only for a valid unexpired token", async () => {
    const store = createMemoryStore({ pack: Buffer.from("zip-bytes") });
    const token = createDownloadToken({ orderId: "ORD_1", email: "buyer@example.com", exp: now + 3600 }, secret);
    const ok = await fulfillDownload({ token, now: now * 1000, config, store });
    assert.equal(ok.ok, true);
    if (ok.ok) {
      assert.equal(ok.filename, "christmas-complete-pack.zip");
      assert.equal(ok.orderId, "ORD_1");
    }

    const bad = await fulfillDownload({ token: "invalid", now: now * 1000, config, store });
    assert.equal(bad.ok, false);
    if (!bad.ok) {
      assert.equal(bad.status, 403);
      assert.equal(bad.reason, "malformed");
    }
  });
});

describe("money helpers", () => {
  it("parses 9.99 as 999 cents and matches list prices", () => {
    assert.equal(moneyToCents("9.99"), 999);
    assert.equal(moneyToCents("9.990"), 999);
    assert.equal(
      amountMatches({ currency: "USD", listPrice: { subtotal: "9.99", total: "10.79" }, amount: "10.79" }, 999, "USD"),
      true,
    );
    assert.equal(
      amountMatches({ currency: "USD", listPrice: { subtotal: "19.99", total: "19.99" }, amount: "9.99" }, 999, "USD"),
      false,
    );
  });
});
