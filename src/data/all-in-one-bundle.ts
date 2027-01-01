export const BUNDLE_PACK_ID = "all-in-one-bundle";
export const BUNDLE_PRICE_USD = "3.99";
export const BUNDLE_PRICE_CENTS = 399;
export const BUNDLE_PATH = "/all-in-one-bundle/";
export const BUNDLE_PATH_KO = "/ko/all-in-one-bundle/";
export const BUNDLE_THANKS_PATH = "/all-in-one-bundle/thanks/";

export function bundlePath(lang: "en" | "ko"): string {
  return lang === "ko" ? BUNDLE_PATH_KO : BUNDLE_PATH;
}
export const BUNDLE_NAME = "All-in-One 120 Templates Bundle";
export const BUNDLE_PRODUCT_NAME = "Paper Squishy 120 Templates All-in-One Bundle";
export const BUNDLE_ZIP_FILENAME = "paper-squishy-120-all-in-one-bundle.zip";
export const BUNDLE_BLOB_PATHNAME = "paid-packs/paper-squishy-120-all-in-one-bundle.zip";

export const BUNDLE_CATEGORY_COUNTS = [
  { slug: "food", name: "Food", nameKo: "음식", count: 25 },
  { slug: "animal", name: "Animals", nameKo: "동물", count: 20 },
  { slug: "christmas", name: "Christmas", nameKo: "크리스마스", count: 15 },
  { slug: "halloween", name: "Halloween", nameKo: "할로윈", count: 15 },
  { slug: "fruit", name: "Fruit", nameKo: "과일", count: 15 },
  { slug: "cute", name: "Cute", nameKo: "귀여운 도안", count: 20 },
  { slug: "school", name: "School", nameKo: "학용품", count: 10 },
] as const;

export const BUNDLE_TEMPLATE_COUNT = 120;
export const BUNDLE_PDF_COUNT = 240;
