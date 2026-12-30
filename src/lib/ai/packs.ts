import {
  AI_CREDITS_15_CREDITS,
  AI_CREDITS_15_PACK_ID,
  AI_CREDITS_15_PRICE_CENTS,
  AI_CREDITS_15_PRICE_USD,
  AI_CREDITS_15_PRODUCT_NAME,
  AI_CREDITS_5_CREDITS,
  AI_CREDITS_5_PACK_ID,
  AI_CREDITS_5_PRICE_CENTS,
  AI_CREDITS_5_PRICE_USD,
  AI_CREDITS_5_PRODUCT_NAME,
  AI_DESIGNER_THANKS_PATH,
} from "../../data/ai-designer";

export type AiPackId = typeof AI_CREDITS_5_PACK_ID | typeof AI_CREDITS_15_PACK_ID;

export type AiPackDefinition = {
  id: AiPackId;
  priceUsd: string;
  amountCents: number;
  credits: number;
  defaultProductName: string;
  productIdEnv: string;
  productNameEnv: string;
  thanksPath: string;
};

export const AI_PACKS: Record<AiPackId, AiPackDefinition> = {
  [AI_CREDITS_5_PACK_ID]: {
    id: AI_CREDITS_5_PACK_ID,
    priceUsd: AI_CREDITS_5_PRICE_USD,
    amountCents: AI_CREDITS_5_PRICE_CENTS,
    credits: AI_CREDITS_5_CREDITS,
    defaultProductName: AI_CREDITS_5_PRODUCT_NAME,
    productIdEnv: "WAFFO_PRODUCT_ID_AI_CREDITS_5",
    productNameEnv: "WAFFO_PRODUCT_NAME_AI_CREDITS_5",
    thanksPath: AI_DESIGNER_THANKS_PATH,
  },
  [AI_CREDITS_15_PACK_ID]: {
    id: AI_CREDITS_15_PACK_ID,
    priceUsd: AI_CREDITS_15_PRICE_USD,
    amountCents: AI_CREDITS_15_PRICE_CENTS,
    credits: AI_CREDITS_15_CREDITS,
    defaultProductName: AI_CREDITS_15_PRODUCT_NAME,
    productIdEnv: "WAFFO_PRODUCT_ID_AI_CREDITS_15",
    productNameEnv: "WAFFO_PRODUCT_NAME_AI_CREDITS_15",
    thanksPath: AI_DESIGNER_THANKS_PATH,
  },
};

export function isAiPackId(value: unknown): value is AiPackId {
  return value === AI_CREDITS_5_PACK_ID || value === AI_CREDITS_15_PACK_ID;
}

export function parseAiPackId(value: unknown): AiPackId | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return isAiPackId(trimmed) ? trimmed : null;
}

export function aiPackDefinition(packId: AiPackId): AiPackDefinition {
  return AI_PACKS[packId];
}

export function aiPackProductId(packId: AiPackId, env: NodeJS.ProcessEnv = process.env): string {
  return (env[AI_PACKS[packId].productIdEnv] ?? "").trim();
}

export function aiPackProductName(packId: AiPackId, env: NodeJS.ProcessEnv = process.env): string {
  const fallback = AI_PACKS[packId].defaultProductName;
  return (env[AI_PACKS[packId].productNameEnv] ?? fallback).trim() || fallback;
}
