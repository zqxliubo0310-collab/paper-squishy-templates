import { PACK_PRICE_USD } from "../../data/christmas-pack";
import { moneyToCents } from "./money";
import { DEFAULT_PACK_PRODUCT_NAME } from "./product";
import {
  ALL_IN_ONE_PACK_ID,
  CHRISTMAS_PACK_ID,
  DEFAULT_CHECKOUT_PACK_ID,
  downloadPackId,
  productDefinition,
  type PackId,
} from "./products";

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
  packId?: PackId;
  thanksPath?: string;
  productIdEnv?: string;
};

const DEFAULT_TTL = 72 * 60 * 60;
const DEFAULT_API_BASE = "https://api.waffo.ai";

export function expectedPackAmountCents(): number {
  return moneyToCents(PACK_PRICE_USD) ?? 999;
}

export function expectedBundleAmountCents(): number {
  return productDefinition(ALL_IN_ONE_PACK_ID).amountCents;
}

export function parseWaffoMode(value: string | undefined): WaffoMode {
  return value?.trim().toLowerCase() === "test" ? "test" : "prod";
}

function sharedPaymentFields(env: NodeJS.ProcessEnv) {
  const ttl = Number(env.DOWNLOAD_LINK_TTL_SECONDS ?? DEFAULT_TTL);
  const origin = (env.PUBLIC_SITE_URL || "https://paper-squishy-templates.vercel.app").replace(/\/+$/, "");
  return {
    webhookPublicKey: (env.WAFFO_WEBHOOK_PUBLIC_KEY ?? "").trim(),
    expectedCurrency: "USD" as const,
    mode: parseWaffoMode(env.WAFFO_MODE),
    storeId: (env.WAFFO_STORE_ID ?? "").trim(),
    downloadSecret: (env.DOWNLOAD_TOKEN_SECRET ?? "").trim(),
    downloadTtlSeconds: Number.isFinite(ttl) && ttl > 0 ? ttl : DEFAULT_TTL,
    siteOrigin: origin,
    merchantId: (env.WAFFO_MERCHANT_ID ?? "").trim(),
    privateKey: (env.WAFFO_PRIVATE_KEY ?? "").trim(),
    apiBase: (env.WAFFO_API_BASE ?? DEFAULT_API_BASE).replace(/\/+$/, "") || DEFAULT_API_BASE,
  };
}

export function loadPaymentConfig(
  env: NodeJS.ProcessEnv = process.env,
  packId: PackId = DEFAULT_CHECKOUT_PACK_ID,
): PaymentConfig {
  const product = productDefinition(packId);
  const productName = (env[product.productNameEnv] ?? product.defaultProductName).trim() || product.defaultProductName;
  const filename = (env[product.filenameEnv] ?? product.packFilename).trim() || product.packFilename;
  const blobPath = (env[product.blobPathnameEnv] ?? product.blobPathname).trim() || product.blobPathname;
  return {
    ...sharedPaymentFields(env),
    productId: (env[product.productIdEnv] ?? "").trim(),
    expectedProductName: productName,
    expectedAmountCents: product.amountCents,
    packFilename: filename,
    blobPackPathname: blobPath,
    packId: product.id,
    thanksPath: product.thanksPath,
    productIdEnv: product.productIdEnv,
  };
}

export function configPackId(config: PaymentConfig): PackId {
  return downloadPackId(config.packId);
}

export function missingWebhookConfig(config: PaymentConfig): string[] {
  const missing: string[] = [];
  if (!config.webhookPublicKey) missing.push("WAFFO_WEBHOOK_PUBLIC_KEY");
  if (!config.productId) missing.push(config.productIdEnv ?? productDefinition(configPackId(config)).productIdEnv);
  if (!config.downloadSecret) missing.push("DOWNLOAD_TOKEN_SECRET");
  return missing;
}

export function missingCheckoutConfig(config: PaymentConfig): string[] {
  const missing: string[] = [];
  if (!config.merchantId) missing.push("WAFFO_MERCHANT_ID");
  if (!config.privateKey) missing.push("WAFFO_PRIVATE_KEY");
  if (!config.productId) missing.push(config.productIdEnv ?? productDefinition(configPackId(config)).productIdEnv);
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
  const path = config.thanksPath ?? productDefinition(configPackId(config)).thanksPath;
  return `${config.siteOrigin}${path}?ref=${encodeURIComponent(ref)}`;
}

export { ALL_IN_ONE_PACK_ID, CHRISTMAS_PACK_ID, DEFAULT_PACK_PRODUCT_NAME };
