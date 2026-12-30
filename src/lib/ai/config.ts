import { parseWaffoMode, paymentsEnabled, type WaffoMode } from "../payment/config";

export const DEFAULT_APIMART_BASE_URL = "https://api.apimart.ai/v1";
export const DEFAULT_APIMART_IMAGE_MODEL = "seedream-5-0-flash";
export const DEFAULT_APIMART_VISION_MODEL = "gemini-3.1-flash-lite-image";
export const DEFAULT_IMAGE_COST_USD = 0.0144;
export const DEFAULT_TRIAL_DAILY_BUDGET_USD = 2;
export const DEFAULT_TOTAL_DAILY_BUDGET_USD = 10;

export type AiRuntimeConfig = {
  mode: WaffoMode;
  generationEnabled: boolean;
  purchaseEnabled: boolean;
  apiKey: string;
  apiBase: string;
  imageModel: string;
  visionModel: string;
  imageCostUsd: number;
  trialDailyBudgetUsd: number;
  totalDailyBudgetUsd: number;
  redisUrl: string;
  redisToken: string;
  allowMemoryStore: boolean;
  allowMockProvider: boolean;
  siteOrigin: string;
  downloadSecret: string;
};

function flagOn(value: string | undefined): boolean {
  const normalized = String(value ?? "").trim().toLowerCase();
  return normalized === "1" || normalized === "true" || normalized === "yes";
}

function numberEnv(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

export function publicAiDesignerEnabled(
  env: ImportMetaEnv | NodeJS.ProcessEnv = typeof process !== "undefined" ? process.env : import.meta.env,
): boolean {
  return flagOn(String((env as NodeJS.ProcessEnv).PUBLIC_AI_DESIGNER_ENABLED ?? import.meta.env.PUBLIC_AI_DESIGNER_ENABLED ?? ""));
}

export function aiGenerationEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return flagOn(env.AI_DESIGNER_GENERATION_ENABLED) || publicAiDesignerEnabled(env);
}

export function aiPurchaseEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return paymentsEnabled(env) && (flagOn(env.AI_DESIGNER_PURCHASE_ENABLED) || publicAiDesignerEnabled(env));
}

export function loadAiConfig(env: NodeJS.ProcessEnv = process.env): AiRuntimeConfig {
  const mode = parseWaffoMode(env.WAFFO_MODE);
  const vercelEnv = (env.VERCEL_ENV ?? "").trim().toLowerCase();
  const isProdRuntime = vercelEnv === "production" || mode === "prod";
  return {
    mode,
    generationEnabled: aiGenerationEnabled(env),
    purchaseEnabled: aiPurchaseEnabled(env),
    apiKey: (env.APIMART_API_KEY ?? "").trim(),
    apiBase: ((env.APIMART_API_BASE ?? DEFAULT_APIMART_BASE_URL).trim() || DEFAULT_APIMART_BASE_URL).replace(/\/+$/, ""),
    imageModel: (env.APIMART_IMAGE_MODEL ?? DEFAULT_APIMART_IMAGE_MODEL).trim() || DEFAULT_APIMART_IMAGE_MODEL,
    visionModel: (env.APIMART_VISION_MODEL ?? DEFAULT_APIMART_VISION_MODEL).trim() || DEFAULT_APIMART_VISION_MODEL,
    imageCostUsd: numberEnv(env.AI_IMAGE_EST_COST_USD, DEFAULT_IMAGE_COST_USD),
    trialDailyBudgetUsd: numberEnv(env.AI_TRIAL_DAILY_BUDGET_USD, DEFAULT_TRIAL_DAILY_BUDGET_USD),
    totalDailyBudgetUsd: numberEnv(env.AI_DAILY_BUDGET_USD, DEFAULT_TOTAL_DAILY_BUDGET_USD),
    redisUrl: (env.AI_UPSTASH_REDIS_REST_URL ?? "").trim(),
    redisToken: (env.AI_UPSTASH_REDIS_REST_TOKEN ?? "").trim(),
    allowMemoryStore: env.AI_STORE === "memory" || env.PAYMENT_STORE === "memory" || !isProdRuntime,
    allowMockProvider: env.AI_IMAGE_PROVIDER === "mock" || env.NODE_ENV === "test",
    siteOrigin: (env.PUBLIC_SITE_URL || "https://papersquishytemplates.com").replace(/\/+$/, ""),
    downloadSecret: (env.DOWNLOAD_TOKEN_SECRET ?? env.AI_DOWNLOAD_TOKEN_SECRET ?? "").trim(),
  };
}

export function walletCookieName(mode: WaffoMode): string {
  return mode === "test" ? "pst_ai_wallet_test" : "pst_ai_wallet";
}

export function missingGenerationConfig(config: AiRuntimeConfig): string[] {
  const missing: string[] = [];
  if (!config.generationEnabled) missing.push("AI_DESIGNER_GENERATION_ENABLED");
  if (!config.allowMockProvider && !config.apiKey) missing.push("APIMART_API_KEY");
  if (!config.redisUrl || !config.redisToken) {
    if (!config.allowMemoryStore) {
      missing.push("AI_UPSTASH_REDIS_REST_URL", "AI_UPSTASH_REDIS_REST_TOKEN");
    }
  }
  return missing;
}
