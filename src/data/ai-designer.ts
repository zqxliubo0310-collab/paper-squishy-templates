export const AI_DESIGNER_PATH = "/ai-paper-squishy/";
export const AI_DESIGNER_PATH_KO = "/ko/ai-paper-squishy/";
export const AI_DESIGNER_THANKS_PATH = "/ai-paper-squishy/thanks/";
export const AI_DESIGNER_THANKS_PATH_KO = "/ko/ai-paper-squishy/thanks/";
export const PRICING_PATH = "/pricing/";
export const PRICING_PATH_KO = "/ko/pricing/";

export const AI_CREDITS_5_PACK_ID = "ai-credits-5";
export const AI_CREDITS_15_PACK_ID = "ai-credits-15";

export const AI_CREDITS_5_PRICE_USD = "1.99";
export const AI_CREDITS_5_PRICE_CENTS = 199;
export const AI_CREDITS_5_CREDITS = 5;
export const AI_CREDITS_5_PRODUCT_NAME = "Paper Squishy AI Credits - 5 Generations";

export const AI_CREDITS_15_PRICE_USD = "4.99";
export const AI_CREDITS_15_PRICE_CENTS = 499;
export const AI_CREDITS_15_CREDITS = 15;
export const AI_CREDITS_15_PRODUCT_NAME = "Paper Squishy AI Credits - 15 Generations";

export const AI_CREDIT_TTL_MS = 365 * 24 * 60 * 60 * 1000;
export const AI_FREE_RESULT_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const AI_PAID_RESULT_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export const AI_EXAMPLE_PROMPT =
  "a cute boba milk tea cat wearing a tiny Christmas hat, smiling";

export const AI_PROMPT_TEMPLATE =
  "Flat 2D printable paper squishy template of {input}. One centered front-view subject only. Simple rounded silhouette that is easy to cut with scissors. Thick clean black outline that is the cut line. Flat solid colors with no gradients and no glossy highlights. Pure white background. No sticker, no white sticker border, no die-cut margin, no drop shadow, no cast shadow, no 3D shading, no text, no background objects.";

export const AI_PHOTO_PROMPT_PREFIX =
  "Redraw the main subject as a printable paper squishy illustration. Keep the subject's main shape and colors. Do not copy any photo background, names, or text. ";

export const SEEDANCE_FOOTER_HREF = "https://seedance-26-video-gpdc.vercel.app/";

export function aiDesignerPath(lang: "en" | "ko"): string {
  return lang === "ko" ? AI_DESIGNER_PATH_KO : AI_DESIGNER_PATH;
}

export function pricingPath(lang: "en" | "ko"): string {
  return lang === "ko" ? PRICING_PATH_KO : PRICING_PATH;
}

export function aiThanksPath(lang: "en" | "ko"): string {
  return lang === "ko" ? AI_DESIGNER_THANKS_PATH_KO : AI_DESIGNER_THANKS_PATH;
}
