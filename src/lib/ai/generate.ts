import { AI_FREE_RESULT_TTL_MS, AI_PAID_RESULT_TTL_MS, pricingPath } from "../../data/ai-designer";
import type { SiteLang } from "../i18n";
import { loadAiConfig, missingGenerationConfig, type AiRuntimeConfig } from "./config";
import { previewDataUri, saveAiFile } from "./files";
import { inspectImage, processGeneratedImage, sanitizeUpload } from "./image";
import { createApimartModerator, type RemoteModerator } from "./moderation";
import { buildTemplatePdfs } from "./pdf";
import { wrapGenerationPrompt, validateUserPrompt } from "./prompt";
import {
  createApimartImageProvider,
  createMockImageProvider,
  describeReferenceImage,
  modelSupportsReferenceImage,
  type ImageProvider,
} from "./provider";
import { defaultAiStore, newAiId, utcDay, type AiStore } from "./store";
import { publicWalletView } from "./wallet";

export type GenerateInput = {
  prompt?: string;
  photo?: Buffer;
  lang: SiteLang;
  walletId: string;
  ip: string;
  idempotencyKey?: string;
};

export type GenerateSuccess = {
  ok: true;
  jobId: string;
  creditType: "free" | "paid";
  credits: number;
  freeAvailable: boolean;
  preview: { front: string; back: string; outline: string };
  downloads: { a4: string; letter: string };
};

export type GenerateFailure = {
  ok: false;
  status: number;
  reason: string;
  redirect?: string;
  credits?: number;
  freeAvailable?: boolean;
};

export type GenerateDeps = {
  config?: AiRuntimeConfig;
  store?: AiStore;
  provider?: ImageProvider;
  moderator?: RemoteModerator;
  now?: number;
};

function clientIp(ip: string): string {
  return ip.split(",")[0]?.trim() || "unknown";
}

export async function generateDesign(
  input: GenerateInput,
  deps: GenerateDeps = {},
): Promise<GenerateSuccess | GenerateFailure> {
  const config = deps.config ?? loadAiConfig();
  const store = deps.store ?? defaultAiStore(config);
  const now = deps.now ?? Date.now();
  const missing = missingGenerationConfig(config);
  if (!config.generationEnabled) {
    return { ok: false, status: 503, reason: "generation_disabled" };
  }
  if (missing.length && !config.allowMockProvider) {
    return { ok: false, status: 503, reason: "not_configured" };
  }

  if (await store.hitRateLimit(`wallet:${input.walletId}`, 6, 60)) {
    return { ok: false, status: 429, reason: "rate_limited" };
  }
  if (await store.hitRateLimit(`ip:${clientIp(input.ip)}`, 20, 60)) {
    return { ok: false, status: 429, reason: "rate_limited" };
  }

  const wallet = (await store.getWallet(input.walletId)) ?? (await store.createWallet());
  const view = publicWalletView(wallet, now);
  const useFree = view.freeAvailable;
  if (!useFree && view.credits < 1) {
    return {
      ok: false,
      status: 402,
      reason: "no_credits",
      redirect: pricingPath(input.lang),
      credits: 0,
      freeAvailable: false,
    };
  }

  const spend = await store.getSpend(utcDay(now));
  if (spend.total + config.imageCostUsd > config.totalDailyBudgetUsd) {
    return { ok: false, status: 503, reason: "daily_budget" };
  }
  if (useFree && spend.trial + config.imageCostUsd > config.trialDailyBudgetUsd) {
    return { ok: false, status: 503, reason: "trial_budget" };
  }

  let userPrompt = "";
  let referenceDataUri: string | undefined;
  const moderator = deps.moderator ?? createApimartModerator(config);

  if (input.photo) {
    if (input.photo.byteLength > 4 * 1024 * 1024) {
      return { ok: false, status: 400, reason: "image_too_large" };
    }
    const inspected = await inspectImage(input.photo);
    if (!inspected.ok) return { ok: false, status: 400, reason: inspected.reason };
    const sanitized = await sanitizeUpload(input.photo);
    const extra = input.prompt ? validateUserPrompt(input.prompt) : { ok: true as const, prompt: "the uploaded subject" };
    if (!extra.ok && input.prompt) return { ok: false, status: 400, reason: extra.reason };
    userPrompt = extra.ok ? extra.prompt : "the uploaded subject";
    const [imageMod, realPerson, textMod] = await Promise.all([
      moderator.moderateImage(sanitized.dataUri),
      moderator.imageHasRealPerson(sanitized.dataUri),
      moderator.moderateText(userPrompt),
    ]);
    if (!imageMod.ok) return { ok: false, status: 400, reason: imageMod.reason };
    if (realPerson) return { ok: false, status: 400, reason: "real_person_photo" };
    if (!textMod.ok) return { ok: false, status: 400, reason: textMod.reason };
    referenceDataUri = sanitized.dataUri;
  } else {
    const checked = validateUserPrompt(input.prompt);
    if (!checked.ok) return { ok: false, status: 400, reason: checked.reason };
    const textMod = await moderator.moderateText(checked.prompt);
    if (!textMod.ok) return { ok: false, status: 400, reason: textMod.reason };
    userPrompt = checked.prompt;
  }

  let lotId = "";
  let creditType: "free" | "paid" = "paid";
  if (useFree) {
    const claimed = await store.markFreeUsed(wallet.id);
    if (!claimed) {
      const latest = publicWalletView((await store.getWallet(wallet.id)) ?? wallet, now);
      if (latest.credits < 1) {
        return { ok: false, status: 402, reason: "no_credits", redirect: pricingPath(input.lang) };
      }
    } else {
      creditType = "free";
    }
  }
  if (creditType === "paid") {
    const reserved = await store.reserveCredit(wallet.id, now);
    if (!reserved.ok) {
      return { ok: false, status: 402, reason: "no_credits", redirect: pricingPath(input.lang) };
    }
    lotId = reserved.lotId;
  }

  const jobId = newAiId("job");
  const expiresAt = now + (creditType === "free" ? AI_FREE_RESULT_TTL_MS : AI_PAID_RESULT_TTL_MS);
  await store.putJob({
    id: jobId,
    walletId: wallet.id,
    status: "running",
    creditType,
    createdAt: now,
    expiresAt,
  });
  await store.addSpend(creditType === "free" ? "trial" : "paid", config.imageCostUsd, utcDay(now));

  const refund = async (reason: string) => {
    if (creditType === "free") await store.restoreFreeTry(wallet.id);
    else if (lotId) await store.refundCredit(wallet.id, lotId);
    await store.putJob({
      id: jobId,
      walletId: wallet.id,
      status: reason === "moderation_blocked" ? "rejected" : "failed",
      creditType,
      createdAt: now,
      expiresAt,
      error: reason,
    });
    await store.appendLedger({
      id: newAiId("led"),
      walletId: wallet.id,
      type: "refund",
      amount: 1,
      jobId,
      createdAt: Date.now(),
    });
  };

  try {
    const provider =
      deps.provider ??
      (config.allowMockProvider && !config.apiKey
        ? createMockImageProvider()
        : createApimartImageProvider(config));
    let generationPrompt = userPrompt;
    let generationReference = referenceDataUri;
    if (referenceDataUri && !modelSupportsReferenceImage(config.imageModel) && !deps.provider) {
      const described = await describeReferenceImage(config, referenceDataUri);
      generationPrompt = [described, userPrompt === "the uploaded subject" ? "" : userPrompt]
        .filter(Boolean)
        .join(", ") || "the uploaded subject";
      generationReference = undefined;
    }
    const generated = await provider.generate({
      prompt: wrapGenerationPrompt(generationPrompt, Boolean(referenceDataUri)),
      referenceDataUri: generationReference,
    });
    if (!generated.ok) {
      await refund(generated.reason);
      return { ok: false, status: generated.reason === "moderation_blocked" ? 400 : 502, reason: generated.reason };
    }
    const artwork = await processGeneratedImage(generated.bytes);
    const pdfs = await buildTemplatePdfs(artwork);
    await Promise.all([
      saveAiFile(config, jobId, "front.png", artwork.frontColor, "image/png"),
      saveAiFile(config, jobId, "back.png", artwork.backColor, "image/png"),
      saveAiFile(config, jobId, "outline.png", artwork.frontOutline, "image/png"),
      saveAiFile(config, jobId, "a4.pdf", pdfs.a4, "application/pdf"),
      saveAiFile(config, jobId, "letter.pdf", pdfs.letter, "application/pdf"),
    ]);
    await store.putJob({
      id: jobId,
      walletId: wallet.id,
      status: "succeeded",
      creditType,
      createdAt: now,
      expiresAt,
    });
    await store.appendLedger({
      id: newAiId("led"),
      walletId: wallet.id,
      type: creditType === "free" ? "free" : "settle",
      amount: 1,
      jobId,
      createdAt: Date.now(),
    });
    const latest = publicWalletView((await store.getWallet(wallet.id)) ?? wallet);
    return {
      ok: true,
      jobId,
      creditType,
      credits: latest.credits,
      freeAvailable: latest.freeAvailable,
      preview: {
        front: previewDataUri(artwork.frontColor),
        back: previewDataUri(artwork.backColor),
        outline: previewDataUri(artwork.frontOutline),
      },
      downloads: {
        a4: `/api/ai/download/?job=${encodeURIComponent(jobId)}&paper=a4`,
        letter: `/api/ai/download/?job=${encodeURIComponent(jobId)}&paper=letter`,
      },
    };
  } catch {
    await refund("processing_failed");
    return { ok: false, status: 502, reason: "processing_failed" };
  }
}
