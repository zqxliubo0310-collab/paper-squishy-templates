export type GaLang = "en" | "ko";

export type GaPageType =
  | "home"
  | "template"
  | "category"
  | "pricing"
  | "ai"
  | "bundle"
  | "thanks"
  | "coloring"
  | "maker"
  | "guide"
  | "legal"
  | "download"
  | "not_found"
  | "other";

export type PackOffer = {
  id: "all-in-one-bundle" | "ai-credits-5" | "ai-credits-15";
  name: string;
  value: number;
  currency: "USD";
};

export const PACK_OFFERS: Record<PackOffer["id"], PackOffer> = {
  "all-in-one-bundle": {
    id: "all-in-one-bundle",
    name: "All-in-One 120 Templates Bundle",
    value: 3.99,
    currency: "USD",
  },
  "ai-credits-5": {
    id: "ai-credits-5",
    name: "AI 5 generations",
    value: 1.99,
    currency: "USD",
  },
  "ai-credits-15": {
    id: "ai-credits-15",
    name: "AI 15 generations",
    value: 4.99,
    currency: "USD",
  },
};

const BLOCKED_PARAM_KEYS = new Set([
  "prompt",
  "email",
  "order_id",
  "orderId",
  "wallet",
  "wallet_id",
  "token",
  "photo",
  "file",
  "filename",
]);

export function pageLanguage(pathname: string, fallback: GaLang = "en"): GaLang {
  if (pathname === "/ko" || pathname.startsWith("/ko/")) return "ko";
  return fallback;
}

export function pageTypeFromPath(pathname: string): GaPageType {
  const path = pathname.replace(/\/+$/, "") || "/";
  const bare = path === "/ko" ? "/" : path.replace(/^\/ko(?=\/|$)/, "") || "/";

  if (path === "/" || path === "/ko") return "home";
  if (/^\/templates\/[^/]+\/[^/]+$/.test(bare)) return "template";
  if (bare === "/templates/butter" || /^\/templates\/[^/]+$/.test(bare)) return "category";
  if (bare === "/pricing") return "pricing";
  if (bare.startsWith("/ai-paper-squishy")) return bare.endsWith("/thanks") ? "thanks" : "ai";
  if (bare.startsWith("/all-in-one-bundle")) return bare.endsWith("/thanks") ? "thanks" : "bundle";
  if (bare.startsWith("/christmas-pack")) return bare.endsWith("/thanks") ? "thanks" : "bundle";
  if (bare.startsWith("/squishy-coloring-pages")) return "coloring";
  if (bare.startsWith("/squishy-maker") || bare.startsWith("/paper-squishy-simulator")) return "maker";
  if (bare.startsWith("/how-to-make-a-paper-squishy")) return "guide";
  if (bare === "/privacy" || bare === "/terms") return "legal";
  if (bare === "/download") return "download";
  if (bare === "/404") return "not_found";
  return "other";
}

export function packOffer(packId: string | null | undefined): PackOffer | null {
  if (!packId) return null;
  return PACK_OFFERS[packId as PackOffer["id"]] ?? null;
}

export function packFromCredits(creditsAdded: number): PackOffer | null {
  if (creditsAdded === 5) return PACK_OFFERS["ai-credits-5"];
  if (creditsAdded === 15) return PACK_OFFERS["ai-credits-15"];
  return null;
}

export function parseTemplatePdf(pathname: string): {
  slug: string;
  paper: "a4" | "letter";
  version: "two-page" | "color" | "coloring";
} | null {
  const match = pathname.match(
    /^\/downloads\/([^/]+)\/\1(?:-(color|coloring))?-(a4|letter)\.pdf$/i,
  );
  if (!match) return null;
  return {
    slug: match[1].toLowerCase(),
    version: (match[2]?.toLowerCase() as "color" | "coloring" | undefined) ?? "two-page",
    paper: match[3].toLowerCase() as "a4" | "letter",
  };
}

export function sanitizeGaParams(
  params: Record<string, unknown> | undefined,
): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  if (!params) return clean;
  for (const [key, value] of Object.entries(params)) {
    if (BLOCKED_PARAM_KEYS.has(key)) continue;
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
      clean[key] = value;
    }
  }
  return clean;
}

export function ecommerceItems(offer: PackOffer) {
  return [
    {
      item_id: offer.id,
      item_name: offer.name,
      price: offer.value,
      quantity: 1,
    },
  ];
}
