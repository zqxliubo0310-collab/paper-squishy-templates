import { PACK_PRICE_USD } from "../../data/christmas-pack";
import { moneyToCents } from "./money";
import { DEFAULT_PACK_PRODUCT_NAME } from "./product";

export type WaffoMode = "test" | "prod";

export type PaymentConfig = {
  webhookPublicKey: string;
  productId: string;
  expectedProductName: string;
  expectedAmountCents: number;
  expectedCurrency: string;
  mode: WaffoMode;
  storeId: string;
  downloadSecret: string;
  downloadTtlSeconds: number;
  siteOrigin: string;
  packFilename: string;
  blobPackPathname: string;
  merchantId: string;
  privateKey: string;
  apiBase: string;
};

const DEFAULT_TTL = 72 * 60 * 60;
const DEFAULT_FILENAME = "christmas-complete-pack.zip";
const DEFAULT_BLOB_PATH = "paid-packs/christmas-complete-pack.zip";
const DEFAULT_API_BASE = "https://api.waffo.ai";

export function expectedPackAmountCents(): number {
  return moneyToCents(PACK_PRICE_USD) ?? 999;
}

export function parseWaffoMode(value: string | undefined): WaffoMode {
  return value?.trim().toLowerCase() === "test" ? "test" : "prod";
}

export function loadPaymentConfig(env: NodeJS.ProcessEnv = process.env): PaymentConfig {
  const ttl = Number(env.DOWNLOAD_LINK_TTL_SECONDS ?? DEFAULT_TTL);
  const origin = (env.PUBLIC_SITE_URL || "https://paper-squishy-templates.vercel.app").replace(/\/+$/, "");
  return {
    webhookPublicKey: (env.WAFFO_WEBHOOK_PUBLIC_KEY ?? "").trim(),
    productId: (env.WAFFO_PRODUCT_ID_CHRISTMAS_PACK ?? "").trim(),
    expectedProductName: (env.WAFFO_PRODUCT_NAME_CHRISTMAS_PACK ?? DEFAULT_PACK_PRODUCT_NAME).trim() || DEFAULT_PACK_PRODUCT_NAME,
    expectedAmountCents: expectedPackAmountCents(),
    expectedCurrency: "USD",
    mode: parseWaffoMode(env.WAFFO_MODE),
    storeId: (env.WAFFO_STORE_ID ?? "").trim(),
    downloadSecret: (env.DOWNLOAD_TOKEN_SECRET ?? "").trim(),
    downloadTtlSeconds: Number.isFinite(ttl) && ttl > 0 ? ttl : DEFAULT_TTL,
    siteOrigin: origin,
    packFilename: (env.PACK_DOWNLOAD_FILENAME ?? DEFAULT_FILENAME).trim() || DEFAULT_FILENAME,
    blobPackPathname: (env.BLOB_PACK_PATHNAME ?? DEFAULT_BLOB_PATH).trim() || DEFAULT_BLOB_PATH,
    merchantId: (env.WAFFO_MERCHANT_ID ?? "").trim(),
    privateKey: (env.WAFFO_PRIVATE_KEY ?? "").trim(),
    apiBase: (env.WAFFO_API_BASE ?? DEFAULT_API_BASE).replace(/\/+$/, "") || DEFAULT_API_BASE,
  };
}

export function missingWebhookConfig(config: PaymentConfig): string[] {
  const missing: string[] = [];
  if (!config.webhookPublicKey) missing.push("WAFFO_WEBHOOK_PUBLIC_KEY");
  if (!config.productId) missing.push("WAFFO_PRODUCT_ID_CHRISTMAS_PACK");
  if (!config.downloadSecret) missing.push("DOWNLOAD_TOKEN_SECRET");
  return missing;
}

export function missingCheckoutConfig(config: PaymentConfig): string[] {
  const missing: string[] = [];
  if (!config.merchantId) missing.push("WAFFO_MERCHANT_ID");
  if (!config.privateKey) missing.push("WAFFO_PRIVATE_KEY");
  if (!config.productId) missing.push("WAFFO_PRODUCT_ID_CHRISTMAS_PACK");
  if (!config.downloadSecret) missing.push("DOWNLOAD_TOKEN_SECRET");
  return missing;
}

export function paymentsEnabled(env: ImportMetaEnv | NodeJS.ProcessEnv = import.meta.env): boolean {
  const value = String(env.PUBLIC_PAYMENTS_ENABLED ?? "").trim().toLowerCase();
  return value === "1" || value === "true" || value === "yes";
}

export function downloadUrlForToken(config: PaymentConfig, token: string): string {
  return `${config.siteOrigin}/download/?token=${encodeURIComponent(token)}`;
}

export function thanksUrlForRef(config: PaymentConfig, ref: string): string {
  return `${config.siteOrigin}/christmas-pack/thanks/?ref=${encodeURIComponent(ref)}`;
}
