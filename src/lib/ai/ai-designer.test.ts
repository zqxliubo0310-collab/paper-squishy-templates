import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { describe, it } from "node:test";
import { PDFDocument } from "pdf-lib";
import { wrapGenerationPrompt, validateUserPrompt } from "./prompt.ts";
import { localTextModeration, createMockModerator } from "./moderation.ts";
import { createMemoryAiStore } from "./store.ts";
import { generateDesign } from "./generate.ts";
import { createMockImageProvider } from "./provider.ts";
import { processGeneratedImage } from "./image.ts";
import { buildTemplatePdfs, CALIBRATION_BAR_PT, paperPageSize } from "./pdf.ts";
import { fulfillAiPaidOrder, restoreAiCredits, startAiCheckout } from "./payments.ts";
import { handleWaffoWebhook, startCheckout, claimByOrderAndEmail } from "../payment/fulfillment.ts";
import { createMemoryStore } from "../payment/store.ts";
import { createMemoryWaffoClient } from "../payment/waffo-api.ts";
import { signWebhookPayload } from "../payment/signature.ts";
import type { PaymentConfig } from "../payment/config.ts";
import type { AiRuntimeConfig } from "./config.ts";
import { indexedPathsEn, indexedPathsKo, hasKoreanCounterpart } from "../i18n.ts";
import { AI_DESIGNER_PATH, PRICING_PATH } from "../../data/ai-designer.ts";

const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const publicPem = publicKey.export({ type: "spki", format: "pem" }).toString();
const privatePem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();

const payment: PaymentConfig = {
  webhookPublicKey: publicPem,
  productId: "PROD_ALL_IN_ONE_BUNDLE",
  expectedProductName: "Paper Squishy 120 Templates All-in-One Bundle",
  expectedAmountCents: 399,
  expectedCurrency: "USD",
  mode: "test",
  storeId: "STO_TEST",
  downloadSecret: "test-download-secret-32-chars-long!",
  downloadTtlSeconds: 3600,
  siteOrigin: "https://papersquishytemplates.com",
  packFilename: "paper-squishy-120-all-in-one-bundle.zip",
  blobPackPathname: "paid-packs/paper-squishy-120-all-in-one-bundle.zip",
  merchantId: "MERCH_TEST",
  privateKey: privatePem,
  apiBase: "https://api.waffo.ai",
  packId: "all-in-one-bundle",
  thanksPath: "/all-in-one-bundle/thanks/",
};

function aiConfig(overrides: Partial<AiRuntimeConfig> = {}): AiRuntimeConfig {
  return {
    mode: "test",
    generationEnabled: true,
    purchaseEnabled: true,
    apiKey: "",
    apiBase: "https://api.apimart.ai/v1",
    imageModel: "z-image-turbo",
    visionModel: "gemini-3.1-flash-lite-image",
    imageCostUsd: 0.0144,
    trialDailyBudgetUsd: 2,
    totalDailyBudgetUsd: 10,
    redisUrl: "",
    redisToken: "",
    allowMemoryStore: true,
    allowMockProvider: true,
    siteOrigin: "https://papersquishytemplates.com",
    downloadSecret: payment.downloadSecret,
    ...overrides,
  };
}

async function samplePng(): Promise<Buffer> {
  const generated = await createMockImageProvider().generate({ prompt: "x" });
  if (!generated.ok) throw new Error("mock image failed");
  return generated.bytes;
}

describe("prompt wrapping and local moderation", () => {
  it("wraps the user text in the fixed squishy template", () => {
    const wrapped = wrapGenerationPrompt("strawberry bunny");
    assert.match(wrapped, /strawberry bunny/);
    assert.match(wrapped, /printable paper squishy/);
    assert.match(wrapped, /Pure white background/);
    assert.match(wrapped, /no 3D shading/);
    assert.match(wrapped, /no white sticker border/);
    assert.ok(wrapped.length <= 800);
  });

  it("builds a z-image-turbo request without n or reference images", async () => {
    const { buildImageGenerationBody, modelSupportsImageCount, modelSupportsReferenceImage } = await import("./provider.ts");
    const body = buildImageGenerationBody("z-image-turbo", "flat bunny", "data:image/png;base64,abc");
    assert.equal(body.model, "z-image-turbo");
    assert.equal(body.size, "1:1");
    assert.equal(body.resolution, "1K");
    assert.equal(body.prompt_extend, false);
    assert.equal("n" in body, false);
    assert.equal("image_urls" in body, false);
    assert.equal(modelSupportsImageCount("z-image-turbo"), false);
    assert.equal(modelSupportsReferenceImage("z-image-turbo"), false);
    const seedream = buildImageGenerationBody("seedream-5-0-flash", "flat bunny", "data:image/png;base64,abc");
    assert.equal(seedream.n, 1);
    assert.deepEqual(seedream.image_urls, ["data:image/png;base64,abc"]);
  });

  it("rejects short prompts and blocked copyright or unsafe text", () => {
    assert.equal(validateUserPrompt("hi").ok, false);
    assert.equal(localTextModeration("Hello Kitty with a bow").ok, false);
    assert.equal(localTextModeration("a cute strawberry bunny").ok, true);
  });
});

describe("artwork and PDF", () => {
  it("mirrors the back from the front and builds matching A4 and Letter PDFs", async () => {
    const artwork = await processGeneratedImage(await samplePng());
    assert.notEqual(artwork.frontColor.equals(artwork.backColor), true);
    const again = await processGeneratedImage(await samplePng());
    assert.equal(artwork.frontOutline.equals(again.frontOutline), true);
    const pdfs = await buildTemplatePdfs(artwork);
    for (const [paper, bytes] of [["a4", pdfs.a4], ["letter", pdfs.letter]] as const) {
      const doc = await PDFDocument.load(bytes);
      assert.equal(doc.getPageCount(), 2);
      const page = doc.getPage(0);
      const expected = paperPageSize(paper);
      assert.ok(Math.abs(page.getWidth() - expected.width) < 1);
      assert.ok(Math.abs(page.getHeight() - expected.height) < 1);
    }
    assert.ok(Math.abs(CALIBRATION_BAR_PT - 141.732) < 0.01);
  });
});

describe("free try, credits, refunds, and redirects", () => {
  it("gives the first generation free and then asks for credits", async () => {
    const store = createMemoryAiStore();
    const wallet = await store.createWallet();
    const first = await generateDesign(
      { prompt: "strawberry bunny", lang: "en", walletId: wallet.id, ip: "1.1.1.1" },
      {
        config: aiConfig(),
        store,
        provider: createMockImageProvider(),
        moderator: createMockModerator(),
      },
    );
    assert.equal(first.ok, true);
    if (first.ok) {
      assert.equal(first.creditType, "free");
      assert.equal(first.freeAvailable, false);
    }
    const second = await generateDesign(
      { prompt: "rainbow cloud", lang: "en", walletId: wallet.id, ip: "1.1.1.1" },
      {
        config: aiConfig(),
        store,
        provider: createMockImageProvider(),
        moderator: createMockModerator(),
      },
    );
    assert.equal(second.ok, false);
    if (!second.ok) {
      assert.equal(second.status, 402);
      assert.equal(second.redirect, "/pricing/");
    }
    const korean = await generateDesign(
      { prompt: "rainbow cloud", lang: "ko", walletId: wallet.id, ip: "1.1.1.1" },
      {
        config: aiConfig(),
        store,
        provider: createMockImageProvider(),
        moderator: createMockModerator(),
      },
    );
    assert.equal(korean.ok, false);
    if (!korean.ok) assert.equal(korean.redirect, "/ko/pricing/");
  });

  it("spends one credit and restores it when the model fails", async () => {
    const store = createMemoryAiStore();
    const wallet = await store.createWallet();
    await store.markFreeUsed(wallet.id);
    await store.grantCredits({
      walletId: wallet.id,
      orderId: "ORD_FAIL",
      credits: 5,
      expiresAt: Date.now() + 100000,
    });
    const failed = await generateDesign(
      { prompt: "strawberry bunny", lang: "en", walletId: wallet.id, ip: "1.1.1.1" },
      {
        config: aiConfig(),
        store,
        provider: createMockImageProvider({ fail: "provider_error" }),
        moderator: createMockModerator(),
      },
    );
    assert.equal(failed.ok, false);
    assert.equal((await store.getWallet(wallet.id))?.credits, 5);
  });

  it("rejects blocked text and real-person photos without spending a free try", async () => {
    const store = createMemoryAiStore();
    const wallet = await store.createWallet();
    const blocked = await generateDesign(
      { prompt: "Hello Kitty picnic", lang: "en", walletId: wallet.id, ip: "1.1.1.1" },
      { config: aiConfig(), store, provider: createMockImageProvider(), moderator: createMockModerator() },
    );
    assert.equal(blocked.ok, false);
    assert.equal((await store.getWallet(wallet.id))?.freeUsed, false);

    const photo = await generateDesign(
      {
        prompt: "my drawing",
        photo: await samplePng(),
        lang: "en",
        walletId: wallet.id,
        ip: "1.1.1.1",
      },
      {
        config: aiConfig(),
        store,
        provider: createMockImageProvider(),
        moderator: createMockModerator({ realPerson: true }),
      },
    );
    assert.equal(photo.ok, false);
    if (!photo.ok) assert.equal(photo.reason, "real_person_photo");
    assert.equal((await store.getWallet(wallet.id))?.freeUsed, false);
  });
});

describe("AI credit payments stay isolated from the bundle", () => {
  it("grants credits once per paid AI order and never unlocks the bundle", async () => {
    process.env.WAFFO_PRODUCT_ID_AI_CREDITS_5 = "PROD_AI_5";
    process.env.WAFFO_MODE = "test";
    process.env.PUBLIC_PAYMENTS_ENABLED = "true";
    process.env.PUBLIC_AI_DESIGNER_ENABLED = "true";
    const payStore = createMemoryStore();
    const aiStore = createMemoryAiStore();
    const wallet = await aiStore.createWallet();
    const waffo = createMemoryWaffoClient();
    const started = await startAiCheckout({
      pack: "ai-credits-5",
      walletId: wallet.id,
      lang: "en",
      payment,
      store: payStore,
      aiStore,
      waffo,
    });
    assert.equal(started.ok, true);
    if (!started.ok) return;
    const rawBody = JSON.stringify({
      eventType: "order.completed",
      eventId: "PAY_AI_1",
      storeId: "STO_TEST",
      mode: "test",
      data: {
        orderId: "ORD_AI_1",
        orderStatus: "completed",
        paymentStatus: "succeeded",
        buyerEmail: "buyer@example.com",
        currency: "USD",
        amount: "1.99",
        listPrice: { total: "1.99", subtotal: "1.99" },
        productName: "Paper Squishy AI Credits - 5 Generations",
        productMetadata: { productId: "PROD_AI_5" },
        orderMerchantExternalId: started.ref,
      },
    });
    const signed = {
      rawBody,
      signature: signWebhookPayload(rawBody, privatePem, Date.now()),
      now: Date.now(),
      config: payment,
      store: payStore,
      aiStore,
    };
    const first = await handleWaffoWebhook(signed);
    const second = await handleWaffoWebhook(signed);
    assert.equal(first.outcome, "recorded");
    assert.equal(second.outcome, "duplicate");
    assert.equal((await aiStore.getWallet(wallet.id))?.credits, 5);

    const bundleClaim = await claimByOrderAndEmail({
      orderId: "ORD_AI_1",
      email: "buyer@example.com",
      config: payment,
      store: payStore,
      waffo,
    });
    assert.equal(bundleClaim.status, "unknown");

    const restored = await restoreAiCredits({
      orderId: "ORD_AI_1",
      email: "buyer@example.com",
      store: payStore,
      aiStore,
    });
    assert.equal(restored.ok, true);
    if (restored.ok) assert.equal(restored.credits, 5);
  });

  it("does not grant credits for a pending AI payload or a bundle webhook", async () => {
    process.env.WAFFO_PRODUCT_ID_AI_CREDITS_5 = "PROD_AI_5";
    const payStore = createMemoryStore();
    const aiStore = createMemoryAiStore();
    const wallet = await aiStore.createWallet();
    await payStore.putCheckoutRef("psp_" + "cd".repeat(32), {
      status: "pending",
      ref: "psp_" + "cd".repeat(32),
      source: "checkout",
      createdAt: new Date().toISOString(),
      pack: "ai-credits-5",
    });
    await aiStore.putCheckout({
      ref: "psp_" + "cd".repeat(32),
      walletId: wallet.id,
      pack: "ai-credits-5",
      lang: "en",
      createdAt: Date.now(),
    });
    const pendingBody = JSON.stringify({
      eventType: "order.completed",
      eventId: "PAY_AI_PENDING",
      storeId: "STO_TEST",
      mode: "test",
      data: {
        orderId: "ORD_AI_PENDING",
        orderStatus: "pending",
        paymentStatus: "succeeded",
        buyerEmail: "buyer@example.com",
        currency: "USD",
        listPrice: { total: "1.99", subtotal: "1.99" },
        productMetadata: { productId: "PROD_AI_5" },
        orderMerchantExternalId: "psp_" + "cd".repeat(32),
      },
    });
    const pending = await handleWaffoWebhook({
      rawBody: pendingBody,
      signature: signWebhookPayload(pendingBody, privatePem, Date.now()),
      now: Date.now(),
      config: payment,
      store: payStore,
      aiStore,
    });
    assert.equal(pending.outcome, "rejected");
    assert.equal((await aiStore.getWallet(wallet.id))?.credits, 0);

    const granted = await fulfillAiPaidOrder({
      ref: "psp_" + "cd".repeat(32),
      orderId: "ORD_BUNDLE_SHOULD_NOT",
      email: "buyer@example.com",
      data: {
        currency: "USD",
        listPrice: { total: "3.99", subtotal: "3.99" },
        productName: "Paper Squishy 120 Templates All-in-One Bundle",
        productMetadata: { productId: "PROD_ALL_IN_ONE_BUNDLE" },
      },
      store: payStore,
      aiStore,
    });
    assert.equal(granted.ok, false);
  });

  it("keeps unknown checkout packs from becoming a Christmas or AI grant", async () => {
    const store = createMemoryStore();
    const waffo = createMemoryWaffoClient();
    const unknown = await startCheckout({ pack: "not-a-real-pack", store, waffo, config: payment });
    assert.equal(unknown.ok, false);
    if (!unknown.ok) assert.equal(unknown.reason, "unknown_pack");
  });
});

describe("indexed AI Designer and Pricing routes", () => {
  it("lists bilingual designer and pricing URLs", () => {
    assert.ok(indexedPathsEn.includes(AI_DESIGNER_PATH));
    assert.ok(indexedPathsEn.includes(PRICING_PATH));
    assert.ok(indexedPathsKo.includes("/ko/ai-paper-squishy/"));
    assert.ok(indexedPathsKo.includes("/ko/pricing/"));
    assert.equal(hasKoreanCounterpart("/pricing/"), true);
  });
});
