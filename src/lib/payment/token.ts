import { createHmac, timingSafeEqual } from "node:crypto";

export type DownloadTokenPayload = {
  orderId: string;
  email: string;
  exp: number;
  pack?: string;
};

function base64UrlEncode(value: string | Buffer): string {
  const buf = typeof value === "string" ? Buffer.from(value, "utf8") : value;
  return buf.toString("base64url");
}

function base64UrlDecodeToString(value: string): string {
  return Buffer.from(value, "base64url").toString("utf8");
}

function hmac(secret: string, data: string): Buffer {
  return createHmac("sha256", secret).update(data, "utf8").digest();
}

export function createDownloadToken(
  payload: DownloadTokenPayload,
  secret: string,
): string {
  const body = base64UrlEncode(JSON.stringify({
    v: 1,
    o: payload.orderId,
    e: payload.email,
    exp: payload.exp,
    ...(payload.pack ? { p: payload.pack } : {}),
  }));
  const sig = base64UrlEncode(hmac(secret, body));
  return `${body}.${sig}`;
}

export type TokenCheck =
  | { ok: true; payload: DownloadTokenPayload }
  | { ok: false; reason: "missing" | "malformed" | "mismatch" | "expired" };

export function verifyDownloadToken(
  token: string,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): TokenCheck {
  if (!token || !secret) return { ok: false, reason: "missing" };
  const parts = token.split(".");
  if (parts.length !== 2) return { ok: false, reason: "malformed" };
  const [body, sig] = parts;
  const expected = hmac(secret, body);
  let provided: Buffer;
  try {
    provided = Buffer.from(sig, "base64url");
  } catch {
    return { ok: false, reason: "malformed" };
  }
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return { ok: false, reason: "mismatch" };
  }
  try {
    const parsed = JSON.parse(base64UrlDecodeToString(body)) as {
      v?: number;
      o?: string;
      e?: string;
      exp?: number;
      p?: string;
    };
    if (parsed.v !== 1 || !parsed.o || !parsed.e || typeof parsed.exp !== "number") {
      return { ok: false, reason: "malformed" };
    }
    if (parsed.exp <= nowSeconds) return { ok: false, reason: "expired" };
    return {
      ok: true,
      payload: {
        orderId: parsed.o,
        email: parsed.e,
        exp: parsed.exp,
        pack: typeof parsed.p === "string" ? parsed.p : undefined,
      },
    };
  } catch {
    return { ok: false, reason: "malformed" };
  }
}

export function expiryFromTtl(ttlSeconds: number, nowMs = Date.now()): number {
  return Math.floor(nowMs / 1000) + ttlSeconds;
}
