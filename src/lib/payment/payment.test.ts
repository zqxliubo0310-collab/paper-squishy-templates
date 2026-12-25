import assert from "node:assert/strict";
import { createSign, generateKeyPairSync } from "node:crypto";
import { describe, it } from "node:test";
import { amountMatches, moneyToCents } from "./money.ts";
import { parsePrivateKey, signWebhookPayload, verifyWebhookSignature } from "./signature.ts";
import { createDownloadToken, verifyDownloadToken } from "./token.ts";
import {
  claimByOrderAndEmail,
  claimByRef,
  fulfillDownload,
  handleWaffoWebhook,
  startCheckout,
} from "./fulfillment.ts";
import { createMemoryStore } from "./store.ts";
import { collectOrderAliases, createMemoryWaffoClient, isOfficialOrderAlias } from "./waffo-api.ts";
import { emailsMatch, normalizeEmail } from "./emails.ts";
import type { PaymentConfig } from "./config.ts";
import { expectedBundleAmountCents, expectedPackAmountCents, loadPaymentConfig } from "./config.ts";
import { checkoutPackId, downloadPackId } from "./products.ts";

const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const publicPem = publicKey.export({ type: "spki", format: "pem" }).toString();
const privatePem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();

const config: PaymentConfig = {
  webhookPublicKey: publicPem,
  productId: "PROD_CHRISTMAS_PACK",
  expectedProductName: "Christmas Paper Squishy Complete Pack",
  expectedAmountCents: 999,
  expectedCurrency: "USD",
  mode: "prod",
  storeId: "STO_TEST",
  downloadSecret: "test-download-secret-32-chars-long!",
  downloadTtlSeconds: 72 * 60 * 60,
  siteOrigin: "https://paper-squishy-templates.vercel.app",
  packFilename: "christmas-complete-pack.zip",
  blobPackPathname: "paid-packs/christmas-complete-pack.zip",
  merchantId: "MERCH_TEST",
  privateKey: privatePem,
  apiBase: "https://api.waffo.ai",
};

const PAID_REF = "psp_" + "ab".repeat(32);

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
      orderMerchantExternalId: PAID_REF,
      orderMetadata: { downloadRef: PAID_REF },
      paymentId: "PAY_1",
      paymentStatus: "succeeded",
      ...dataOverrides,
    },
    ...overrides,
  };
  return JSON.stringify(body);
}


async function seedPending(store: ReturnType<typeof createMemoryStore>, ref = PAID_REF) {
  await store.putCheckoutRef(ref, {
    status: "pending",
    ref,
    source: "checkout",
    createdAt: new Date().toISOString(),
  });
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

describe("webhook recording", () => {
  it("records a paid order after a valid webhook and does not require email", async () => {
    const store = createMemoryStore();
    await seedPending(store);
    const result = await handleWaffoWebhook({ ...signed(eventBody()), config, store });
    assert.equal(result.outcome, "recorded");
    assert.equal(result.httpStatus, 200);
    const paid = await store.getRef(PAID_REF);
    assert.equal(paid?.status, "paid");
    assert.equal(paid?.orderId, "ORD_1");
    assert.equal(paid?.email, "buyer@example.com");
  });

  it("does not record a request with an invalid signature", async () => {
    const store = createMemoryStore();
    await seedPending(store);
    const rawBody = eventBody();
    const result = await handleWaffoWebhook({
      rawBody,
      signature: "t=1,v1=AAAA",
      now: Date.now(),
      config,
      store,
    });
    assert.equal(result.outcome, "invalid_signature");
    assert.equal(result.httpStatus, 401);
    assert.equal((await store.getRef(PAID_REF))?.status, "pending");
  });

  it("rejects the wrong product id and does not mark the order paid", async () => {
    const store = createMemoryStore();
    await seedPending(store);
    const result = await handleWaffoWebhook({
      ...signed(eventBody({}, { productMetadata: { productId: "PROD_OTHER" } })),
      config,
      store,
    });
    assert.equal(result.outcome, "rejected");
    assert.equal(result.reason, "wrong_product");
    assert.equal(result.httpStatus, 200);
    assert.equal((await store.getRef(PAID_REF))?.status, "pending");
  });

  it("records a paid order when product id is absent but productName matches exactly", async () => {
    const store = createMemoryStore();
    await seedPending(store);
    const result = await handleWaffoWebhook({
      ...signed(eventBody({}, {
        productMetadata: {},
        productName: "Christmas Paper Squishy Complete Pack",
      })),
      config,
      store,
    });
    assert.equal(result.outcome, "recorded");
    assert.equal((await store.getRef(PAID_REF))?.status, "paid");
  });

  it("rejects a payload with no product id and the wrong product name", async () => {
    const store = createMemoryStore();
    await seedPending(store);
    const result = await handleWaffoWebhook({
      ...signed(eventBody({}, { productMetadata: {}, productName: "Christmas Complete Pack" })),
      config,
      store,
    });
    assert.equal(result.outcome, "rejected");
    assert.equal(result.reason, "wrong_product_name");
    assert.equal((await store.getRef(PAID_REF))?.status, "pending");
  });

  it("rejects an order that does not match a checkout ref created by this site", async () => {
    const store = createMemoryStore();
    const result = await handleWaffoWebhook({
      ...signed(eventBody()),
      config,
      store,
    });
    assert.equal(result.outcome, "rejected");
    assert.equal(result.reason, "unknown_checkout_ref");
    assert.equal(await store.getRef(PAID_REF), null);
  });

  it("rejects the older subscription product even when a checkout ref exists", async () => {
    const store = createMemoryStore();
    await seedPending(store);
    const result = await handleWaffoWebhook({
      ...signed(eventBody({}, {
        productMetadata: { productId: "PROD_0Not3p7idGsVocNRAQXbIN" },
        productName: "Older product",
        amount: "49.90",
        chargedAmount: "49.90",
        listPrice: { total: "49.90", subtotal: "49.90" },
      })),
      config,
      store,
    });
    assert.equal(result.outcome, "rejected");
    assert.equal(result.reason, "wrong_product");
    assert.equal((await store.getRef(PAID_REF))?.status, "pending");
  });

  it("rejects the wrong amount or currency", async () => {
    const store = createMemoryStore();
    await seedPending(store);
    const wrongAmount = await handleWaffoWebhook({
      ...signed(eventBody({}, { amount: "19.99", chargedAmount: "19.99", listPrice: { total: "19.99", subtotal: "19.99" } })),
      config,
      store,
    });
    assert.equal(wrongAmount.outcome, "rejected");
    assert.equal(wrongAmount.reason, "wrong_amount");
    assert.equal((await store.getRef(PAID_REF))?.status, "pending");

    const wrongCurrency = await handleWaffoWebhook({
      ...signed(eventBody({ eventId: "PAY_2" }, { currency: "EUR" })),
      config,
      store,
    });
    assert.equal(wrongCurrency.outcome, "rejected");
    assert.equal(wrongCurrency.reason, "wrong_currency");
  });

  it("accepts 9.99 list price when tax makes chargedAmount higher", async () => {
    const store = createMemoryStore();
    await seedPending(store);
    const result = await handleWaffoWebhook({
      ...signed(eventBody({}, { amount: "10.79", chargedAmount: "10.79", listPrice: { subtotal: "9.99", total: "10.79", taxAmount: "0.80" } })),
      config,
      store,
    });
    assert.equal(result.outcome, "recorded");
    assert.equal((await store.getRef(PAID_REF))?.status, "paid");
  });

  it("is idempotent when the same event is delivered twice", async () => {
    const store = createMemoryStore();
    await seedPending(store);
    const request = { ...signed(eventBody()), config, store };
    const first = await handleWaffoWebhook(request);
    const second = await handleWaffoWebhook(request);
    assert.equal(first.outcome, "recorded");
    assert.equal(second.outcome, "duplicate");
    assert.equal(second.httpStatus, 200);
    assert.equal((await store.getOrder("ORD_1"))?.status, "paid");
  });

  it("ignores test-mode events when WAFFO_MODE is prod", async () => {
    const store = createMemoryStore();
    await seedPending(store);
    const result = await handleWaffoWebhook({
      ...signed(eventBody({ mode: "test" })),
      config,
      store,
    });
    assert.equal(result.outcome, "ignored");
    assert.equal(result.reason, "test_event_in_prod");
    assert.equal((await store.getRef(PAID_REF))?.status, "pending");
  });

  it("marks an order revoked after refund.succeeded", async () => {
    const store = createMemoryStore();
    await seedPending(store);
    await handleWaffoWebhook({ ...signed(eventBody()), config, store });
    const refundBody = JSON.stringify({
      eventType: "refund.succeeded",
      eventId: "REFUND_1",
      storeId: "STO_TEST",
      mode: "prod",
      data: { orderId: "ORD_1" },
    });
    const refund = await handleWaffoWebhook({ ...signed(refundBody), config, store });
    assert.equal(refund.outcome, "ignored");
    assert.equal(await store.isRevoked("ORD_1"), true);
    const status = await claimByRef({ ref: PAID_REF, config, store });
    assert.equal(status.status, "revoked");
  });
});

describe("in-page purchase claim", () => {
  it("does not unlock an unpaid ref from the success URL alone", async () => {
    const store = createMemoryStore();
    const waffo = createMemoryWaffoClient();
    await store.putCheckoutRef(PAID_REF, {
      status: "pending",
      ref: PAID_REF,
      source: "checkout",
      createdAt: new Date().toISOString(),
    });
    const status = await claimByRef({ ref: PAID_REF, config, store, waffo });
    assert.equal(status.status, "pending");
    if (status.status !== "pending") {
      assert.fail("unpaid ref must not yield a download URL");
    }
  });

  it("issues a signed download link after the webhook records the same ref", async () => {
    const store = createMemoryStore();
    const waffo = createMemoryWaffoClient();
    await store.putCheckoutRef(PAID_REF, {
      status: "pending",
      ref: PAID_REF,
      source: "checkout",
      createdAt: new Date().toISOString(),
    });
    const webhook = await handleWaffoWebhook({ ...signed(eventBody()), config, store });
    assert.equal(webhook.outcome, "recorded");
    const status = await claimByRef({ ref: PAID_REF, now: Date.now(), config, store, waffo });
    assert.equal(status.status, "paid");
    if (status.status === "paid") {
      assert.match(status.downloadUrl, /\/download\/\?token=/);
      assert.ok(Date.parse(status.expiresAt) > Date.now());
      assert.equal(status.orderId, "ORD_1");
      assert.equal(status.ref, PAID_REF);
    }
  });

  it("falls back to a GraphQL paid order when the webhook is late", async () => {
    const store = createMemoryStore();
    const waffo = createMemoryWaffoClient();
    await store.putCheckoutRef(PAID_REF, {
      status: "pending",
      ref: PAID_REF,
      source: "checkout",
      createdAt: new Date().toISOString(),
    });
    waffo.orders.push({
      orderId: "ORD_1",
      email: "Buyer@Example.com",
      status: "completed",
      ref: PAID_REF,
      currency: "USD",
      amount: "9.99",
      listPrice: { subtotal: "9.99", total: "9.99" },
      productName: "Christmas Paper Squishy Complete Pack",
    });
    const status = await claimByRef({ ref: PAID_REF, now: Date.now(), config, store, waffo });
    assert.equal(status.status, "paid");
    if (status.status === "paid") {
      assert.match(status.downloadUrl, /\/download\/\?token=/);
    }
    const stored = await store.getRef(PAID_REF);
    assert.equal(stored?.status, "paid");
    assert.equal(stored?.source, "graphql");
    assert.equal(stored?.email, "buyer@example.com");
  });

  it("does not unlock from GraphQL when the amount does not match", async () => {
    const store = createMemoryStore();
    const waffo = createMemoryWaffoClient();
    waffo.orders.push({
      orderId: "ORD_1",
      email: "buyer@example.com",
      status: "completed",
      ref: PAID_REF,
      currency: "USD",
      amount: "1.00",
      listPrice: { subtotal: "1.00", total: "1.00" },
    });
    const status = await claimByRef({ ref: PAID_REF, config, store, waffo });
    assert.equal(status.status, "pending");
  });

  it("recovers a download when order id and email match a verified order", async () => {
    const store = createMemoryStore();
    const waffo = createMemoryWaffoClient();
    await seedPending(store);
    await handleWaffoWebhook({ ...signed(eventBody()), config, store });
    const ok = await claimByOrderAndEmail({
      orderId: "ORD_1",
      email: "  Buyer@Example.com ",
      now: Date.now(),
      config,
      store,
      waffo,
    });
    assert.equal(ok.status, "paid");
    if (ok.status === "paid") {
      assert.match(ok.downloadUrl, /\/download\/\?token=/);
      assert.equal(ok.orderId, "ORD_1");
    }

    const wrongEmail = await claimByOrderAndEmail({
      orderId: "ORD_1",
      email: "other@example.com",
      config,
      store,
      waffo,
    });
    assert.equal(wrongEmail.status, "unknown");

    const missing = await claimByOrderAndEmail({
      orderId: "ORD_MISSING",
      email: "buyer@example.com",
      config,
      store,
      waffo,
    });
    assert.equal(missing.status, "unknown");
  });

  it("recovers with a cashier-style confirmation id when that field is what Waffo sent", async () => {
    const store = createMemoryStore({ pack: Buffer.from("zip") });
    const waffo = createMemoryWaffoClient();
    await seedPending(store);
    const cashierId = "A202612011213394533347";
    const recorded = await handleWaffoWebhook({
      ...signed(eventBody({}, { orderNumber: cashierId })),
      config,
      store,
    });
    assert.equal(recorded.outcome, "recorded");

    const byCashier = await claimByOrderAndEmail({
      orderId: cashierId,
      email: "buyer@example.com",
      now: Date.now(),
      config,
      store,
      waffo,
    });
    assert.equal(byCashier.status, "paid");
    if (byCashier.status === "paid") {
      assert.match(byCashier.downloadUrl, /\/download\/\?token=/);
      assert.equal(byCashier.orderId, "ORD_1");
      assert.equal(byCashier.ref, PAID_REF);
    }

    const byOfficial = await claimByOrderAndEmail({
      orderId: "ORD_1",
      email: "buyer@example.com",
      now: Date.now(),
      config,
      store,
      waffo,
    });
    assert.equal(byOfficial.status, "paid");

    const byRef = await claimByOrderAndEmail({
      orderId: PAID_REF,
      email: "buyer@example.com",
      now: Date.now(),
      config,
      store,
      waffo,
    });
    assert.equal(byRef.status, "paid");

    const wrongEmail = await claimByOrderAndEmail({
      orderId: cashierId,
      email: "other@example.com",
      now: Date.now(),
      config,
      store,
      waffo,
    });
    assert.equal(wrongEmail.status, "unknown");
  });

  it("collects cashier-style and official ids from a webhook-shaped payload", () => {
    const cashierId = "A202612011213394533347";
    const aliases = collectOrderAliases({
      eventId: "PAY_4yLMKoilib2KVIt6PGdt3P",
      data: {
        orderId: "ORD_11QoUYyD6SSfbV7x56Cmhz",
        orderMerchantExternalId: PAID_REF,
        orderNumber: cashierId,
        buyerEmail: "buyer@example.com",
        amount: "9.99",
        productName: "Christmas Paper Squishy Complete Pack",
        paymentId: "PAY_4yLMKoilib2KVIt6PGdt3P",
      },
    });
    assert.ok(aliases.includes(cashierId));
    assert.ok(aliases.includes("ORD_11QoUYyD6SSfbV7x56Cmhz"));
    assert.ok(aliases.includes(PAID_REF));
    assert.ok(aliases.includes("PAY_4yLMKoilib2KVIt6PGdt3P"));
    assert.ok(!aliases.includes("buyer@example.com"));
    assert.ok(!aliases.includes("9.99"));
    assert.equal(isOfficialOrderAlias(cashierId), true);
    assert.equal(isOfficialOrderAlias("ORD_11QoUYyD6SSfbV7x56Cmhz"), true);
  });

  it("recovers from GraphQL when the local record is missing", async () => {
    const store = createMemoryStore();
    const waffo = createMemoryWaffoClient();
    waffo.orders.push({
      orderId: "ORD_99",
      email: "buyer@example.com",
      status: "paid",
      ref: PAID_REF,
      currency: "USD",
      listPrice: { subtotal: "9.99", total: "9.99" },
      productName: "Christmas Paper Squishy Complete Pack",
    });
    const ok = await claimByOrderAndEmail({
      orderId: "ORD_99",
      email: "buyer@example.com",
      now: Date.now(),
      config,
      store,
      waffo,
    });
    assert.equal(ok.status, "paid");
  });

  it("recovers from GraphQL when a cashier-style id is an alias on the remote order", async () => {
    const store = createMemoryStore();
    const waffo = createMemoryWaffoClient();
    const cashierId = "A202612011213394533347";
    waffo.orders.push({
      orderId: "ORD_99",
      email: "buyer@example.com",
      status: "paid",
      ref: PAID_REF,
      aliases: [cashierId],
      currency: "USD",
      listPrice: { subtotal: "9.99", total: "9.99" },
      productName: "Christmas Paper Squishy Complete Pack",
    });
    const ok = await claimByOrderAndEmail({
      orderId: cashierId,
      email: "buyer@example.com",
      now: Date.now(),
      config,
      store,
      waffo,
    });
    assert.equal(ok.status, "paid");
    const stored = await store.getOrder(cashierId);
    assert.equal(stored?.orderId, "ORD_99");
    assert.ok(stored?.aliases?.includes(cashierId));
  });
});

describe("checkout session", () => {
  it("creates a checkout session with a unique ref in the success URL", async () => {
    const store = createMemoryStore();
    const waffo = createMemoryWaffoClient();
    const result = await startCheckout({ config, store, waffo });
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.match(result.ref, /^psp_[a-f0-9]{64}$/);
    assert.equal(waffo.sessions.length, 1);
    assert.equal(waffo.sessions[0]?.successUrl, `https://paper-squishy-templates.vercel.app/christmas-pack/thanks/?ref=${result.ref}`);
    assert.equal((await store.getRef(result.ref))?.status, "pending");
  });

  it("returns 503 when merchant API keys are missing", async () => {
    const store = createMemoryStore();
    const waffo = createMemoryWaffoClient();
    const result = await startCheckout({
      config: { ...config, merchantId: "", privateKey: "" },
      store,
      waffo,
    });
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.status, 503);
      assert.match(result.reason, /not_configured/);
    }
    assert.equal(waffo.sessions.length, 0);
  });
});

describe("download tokens", () => {
  const secret = config.downloadSecret;
  const now = Math.floor(Date.now() / 1000);

  it("rejects a token with a broken signature", () => {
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

describe("email matching", () => {
  it("normalizes and compares emails without leaking a mismatch by length", () => {
    assert.equal(normalizeEmail("  Buyer@Example.com "), "buyer@example.com");
    assert.equal(emailsMatch("Buyer@Example.com", "buyer@example.com"), true);
    assert.equal(emailsMatch("buyer@example.com", "other@example.com"), false);
  });
});


describe("private key formats", () => {
  it("signs the same payload with PEM, escaped-newline PEM, and raw PKCS#8 base64", () => {
    const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
    const derB64 = privateKey.export({ type: "pkcs8", format: "der" }).toString("base64");
    const escaped = pem.replace(/\n/g, "\\n");
    const payload = "POST\n/v1/actions/checkout/create-session\n1\nabc";
    const sign = (value: string) => {
      const signer = createSign("RSA-SHA256");
      signer.update(payload, "utf8");
      signer.end();
      return signer.sign(parsePrivateKey(value), "base64");
    };
    const fromPem = sign(pem);
    assert.equal(sign(derB64), fromPem);
    assert.equal(sign(escaped), fromPem);
    assert.match(derB64, /^MIIE/);
    assert.equal(derB64.includes("BEGIN"), false);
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

  it("parses 3.99 as 399 cents and does not treat 9.99 as the bundle price", () => {
    assert.equal(moneyToCents("3.99"), 399);
    assert.equal(expectedBundleAmountCents(), 399);
    assert.equal(expectedPackAmountCents(), 999);
    assert.equal(
      amountMatches({ currency: "USD", listPrice: { subtotal: "3.99", total: "4.31" }, amount: "4.31" }, 399, "USD"),
      true,
    );
    assert.equal(
      amountMatches({ currency: "USD", listPrice: { subtotal: "9.99", total: "9.99" }, amount: "9.99" }, 399, "USD"),
      false,
    );
  });
});

const bundleConfig: PaymentConfig = {
  ...config,
  productId: "PROD_ALL_IN_ONE_BUNDLE",
  expectedProductName: "Paper Squishy 120 Templates All-in-One Bundle",
  expectedAmountCents: 399,
  packFilename: "paper-squishy-120-all-in-one-bundle.zip",
  blobPackPathname: "paid-packs/paper-squishy-120-all-in-one-bundle.zip",
  packId: "all-in-one-bundle",
  thanksPath: "/all-in-one-bundle/thanks/",
  productIdEnv: "WAFFO_PRODUCT_ID_ALL_IN_ONE_BUNDLE",
};

function bundleEventBody(dataOverrides: Record<string, unknown> = {}) {
  return eventBody({}, {
    amount: "3.99",
    chargedAmount: "3.99",
    listPrice: { total: "3.99", subtotal: "3.99" },
    productName: "Paper Squishy 120 Templates All-in-One Bundle",
    productMetadata: { productId: "PROD_ALL_IN_ONE_BUNDLE" },
    ...dataOverrides,
  });
}

describe("multi-product checkout and fulfillment", () => {
  it("loads $3.99 bundle config from WAFFO_PRODUCT_ID_ALL_IN_ONE_BUNDLE by default", () => {
    const loaded = loadPaymentConfig({
      WAFFO_PRODUCT_ID_ALL_IN_ONE_BUNDLE: "PROD_BUNDLE_ENV",
      WAFFO_PRODUCT_ID_CHRISTMAS_PACK: "PROD_CHRISTMAS_PACK",
      DOWNLOAD_TOKEN_SECRET: "secret",
    });
    assert.equal(loaded.packId, "all-in-one-bundle");
    assert.equal(loaded.productId, "PROD_BUNDLE_ENV");
    assert.equal(loaded.expectedAmountCents, 399);
    assert.equal(loaded.thanksPath, "/all-in-one-bundle/thanks/");
    const christmas = loadPaymentConfig({
      WAFFO_PRODUCT_ID_CHRISTMAS_PACK: "PROD_CHRISTMAS_PACK",
    }, "christmas-pack");
    assert.equal(christmas.expectedAmountCents, 999);
    assert.equal(christmas.productId, "PROD_CHRISTMAS_PACK");
  });

  it("defaults checkout to the all-in-one bundle and treats missing download packs as Christmas", () => {
    assert.equal(checkoutPackId(undefined), "all-in-one-bundle");
    assert.equal(checkoutPackId("all-in-one-bundle"), "all-in-one-bundle");
    assert.equal(downloadPackId(undefined), "christmas-pack");
  });

  it("creates a bundle checkout session and refuses a new Christmas pack checkout", async () => {
    const store = createMemoryStore();
    const waffo = createMemoryWaffoClient();
    const retired = await startCheckout({ pack: "christmas-pack", store, waffo });
    assert.equal(retired.ok, false);
    if (!retired.ok) {
      assert.equal(retired.status, 410);
      assert.equal(retired.reason, "pack_retired");
    }

    const result = await startCheckout({ pack: "all-in-one-bundle", config: bundleConfig, store, waffo });
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(
      waffo.sessions[0]?.successUrl,
      `https://paper-squishy-templates.vercel.app/all-in-one-bundle/thanks/?ref=${result.ref}`,
    );
    assert.equal((await store.getRef(result.ref))?.pack, "all-in-one-bundle");
  });

  it("records a $3.99 bundle webhook and rejects a $9.99 payload for that checkout", async () => {
    const store = createMemoryStore();
    await store.putCheckoutRef(PAID_REF, {
      status: "pending",
      ref: PAID_REF,
      source: "checkout",
      createdAt: new Date().toISOString(),
      pack: "all-in-one-bundle",
    });
    const wrongAmount = await handleWaffoWebhook({
      ...signed(bundleEventBody({
        amount: "9.99",
        chargedAmount: "9.99",
        listPrice: { total: "9.99", subtotal: "9.99" },
      })),
      config: bundleConfig,
      store,
    });
    assert.equal(wrongAmount.outcome, "rejected");
    assert.equal(wrongAmount.reason, "wrong_amount");

    const recorded = await handleWaffoWebhook({
      ...signed(bundleEventBody()),
      config: bundleConfig,
      store,
    });
    assert.equal(recorded.outcome, "recorded");
    assert.equal((await store.getRef(PAID_REF))?.pack, "all-in-one-bundle");
  });

  it("downloads the matching ZIP for bundle tokens and legacy Christmas tokens", async () => {
    const store = createMemoryStore({
      pack: Buffer.from("christmas-zip"),
      filename: "christmas-complete-pack.zip",
      packs: {
        "all-in-one-bundle": {
          pack: Buffer.from("bundle-zip"),
          filename: "paper-squishy-120-all-in-one-bundle.zip",
        },
      },
    });
    const now = Math.floor(Date.now() / 1000);
    const bundleToken = createDownloadToken(
      { orderId: "ORD_BUNDLE", email: "buyer@example.com", exp: now + 3600, pack: "all-in-one-bundle" },
      bundleConfig.downloadSecret,
    );
    const bundle = await fulfillDownload({ token: bundleToken, now: now * 1000, config: bundleConfig, store });
    assert.equal(bundle.ok, true);
    if (bundle.ok) assert.equal(bundle.filename, "paper-squishy-120-all-in-one-bundle.zip");

    const legacyToken = createDownloadToken(
      { orderId: "ORD_1", email: "buyer@example.com", exp: now + 3600 },
      config.downloadSecret,
    );
    const legacy = await fulfillDownload({ token: legacyToken, now: now * 1000, config, store });
    assert.equal(legacy.ok, true);
    if (legacy.ok) assert.equal(legacy.filename, "christmas-complete-pack.zip");
  });
});
