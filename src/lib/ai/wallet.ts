import type { AiRuntimeConfig } from "./config";
import { walletCookieName } from "./config";
import type { AiStore, WalletRecord } from "./store";

export function parseCookies(header: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(value);
  }
  return out;
}

export function readWalletId(request: Request, config: AiRuntimeConfig): string {
  const cookies = parseCookies(request.headers.get("cookie"));
  return (cookies[walletCookieName(config.mode)] ?? "").trim();
}

export function walletSetCookie(config: AiRuntimeConfig, walletId: string): string {
  const secure = config.siteOrigin.startsWith("https://") && process.env.NODE_ENV !== "development" ? "; Secure" : "";
  return `${walletCookieName(config.mode)}=${encodeURIComponent(walletId)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}${secure}`;
}

export async function ensureWallet(
  store: AiStore,
  walletId: string,
): Promise<{ wallet: WalletRecord; created: boolean }> {
  if (walletId) {
    const existing = await store.getWallet(walletId);
    if (existing) return { wallet: existing, created: false };
  }
  const wallet = await store.createWallet();
  return { wallet, created: true };
}

export function publicWalletView(wallet: WalletRecord, now = Date.now()) {
  const credits = wallet.lots
    .filter((lot) => lot.remaining > 0 && lot.expiresAt > now)
    .reduce((sum, lot) => sum + lot.remaining, 0);
  return {
    credits,
    freeAvailable: !wallet.freeUsed,
  };
}
