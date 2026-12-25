import {
  BUNDLE_BLOB_PATHNAME,
  BUNDLE_PACK_ID,
  BUNDLE_PRICE_CENTS,
  BUNDLE_PRICE_USD,
  BUNDLE_PRODUCT_NAME,
  BUNDLE_THANKS_PATH,
  BUNDLE_ZIP_FILENAME,
} from "../../data/all-in-one-bundle";
import { PACK_PRICE_USD } from "../../data/christmas-pack";
import { moneyToCents } from "./money";
import { DEFAULT_PACK_PRODUCT_NAME } from "./product";

export const CHRISTMAS_PACK_ID = "christmas-pack";
export const ALL_IN_ONE_PACK_ID = BUNDLE_PACK_ID;
export const DEFAULT_CHECKOUT_PACK_ID = ALL_IN_ONE_PACK_ID;
export const LEGACY_DOWNLOAD_PACK_ID = CHRISTMAS_PACK_ID;

export type PackId = typeof CHRISTMAS_PACK_ID | typeof ALL_IN_ONE_PACK_ID;

export type PaidProductDefinition = {
  id: PackId;
  priceUsd: string;
  amountCents: number;
  defaultProductName: string;
  productIdEnv: string;
  productNameEnv: string;
  packFilename: string;
  blobPathname: string;
  blobPathnameEnv: string;
  filenameEnv: string;
  localPathEnv: string;
  thanksPath: string;
  salesPath: string;
  checkoutEnabled: boolean;
};

export const PAID_PRODUCTS: Record<PackId, PaidProductDefinition> = {
  [ALL_IN_ONE_PACK_ID]: {
    id: ALL_IN_ONE_PACK_ID,
    priceUsd: BUNDLE_PRICE_USD,
    amountCents: BUNDLE_PRICE_CENTS,
    defaultProductName: BUNDLE_PRODUCT_NAME,
    productIdEnv: "WAFFO_PRODUCT_ID_ALL_IN_ONE_BUNDLE",
    productNameEnv: "WAFFO_PRODUCT_NAME_ALL_IN_ONE_BUNDLE",
    packFilename: BUNDLE_ZIP_FILENAME,
    blobPathname: BUNDLE_BLOB_PATHNAME,
    blobPathnameEnv: "BLOB_ALL_IN_ONE_PATHNAME",
    filenameEnv: "ALL_IN_ONE_DOWNLOAD_FILENAME",
    localPathEnv: "ALL_IN_ONE_PACK_PATH",
    thanksPath: BUNDLE_THANKS_PATH,
    salesPath: "/all-in-one-bundle/",
    checkoutEnabled: true,
  },
  [CHRISTMAS_PACK_ID]: {
    id: CHRISTMAS_PACK_ID,
    priceUsd: PACK_PRICE_USD,
    amountCents: moneyToCents(PACK_PRICE_USD) ?? 999,
    defaultProductName: DEFAULT_PACK_PRODUCT_NAME,
    productIdEnv: "WAFFO_PRODUCT_ID_CHRISTMAS_PACK",
    productNameEnv: "WAFFO_PRODUCT_NAME_CHRISTMAS_PACK",
    packFilename: "christmas-complete-pack.zip",
    blobPathname: "paid-packs/christmas-complete-pack.zip",
    blobPathnameEnv: "BLOB_PACK_PATHNAME",
    filenameEnv: "PACK_DOWNLOAD_FILENAME",
    localPathEnv: "PAID_PACK_PATH",
    thanksPath: "/christmas-pack/thanks/",
    salesPath: "/christmas-pack/",
    checkoutEnabled: false,
  },
};

export function isPackId(value: unknown): value is PackId {
  return value === CHRISTMAS_PACK_ID || value === ALL_IN_ONE_PACK_ID;
}

export function parsePackId(value: unknown): PackId | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return isPackId(trimmed) ? trimmed : null;
}

/** New checkouts default to the live $3.99 bundle. */
export function checkoutPackId(value: unknown): PackId {
  return parsePackId(value) ?? DEFAULT_CHECKOUT_PACK_ID;
}

/** Tokens and records created before multi-product support belong to the Christmas pack. */
export function downloadPackId(value: unknown): PackId {
  return parsePackId(value) ?? LEGACY_DOWNLOAD_PACK_ID;
}

export function productDefinition(packId: PackId): PaidProductDefinition {
  return PAID_PRODUCTS[packId];
}
