import { createPrivateKey, createSign, createVerify, type KeyObject } from "node:crypto";

const DEFAULT_TOLERANCE_MS = 45 * 60 * 1000;

export function parseSignatureHeader(header: string): { t: string; v1: string } | null {
  if (!header) return null;
  const parts: Record<string, string> = {};
  for (const pair of header.split(",")) {
    const [key, ...rest] = pair.split("=");
    if (!key || rest.length === 0) continue;
    parts[key.trim()] = rest.join("=").trim();
  }
  if (!parts.t || !parts.v1) return null;
  return { t: parts.t, v1: parts.v1 };
}

export function normalizePem(value: string): string {
  const trimmed = value.trim();
  if (trimmed.includes("\\n") && !trimmed.includes("\n")) {
    return trimmed.replace(/\\n/g, "\n");
  }
  return trimmed;
}

/**
 * Accept Waffo merchant private keys in any of the forms the dashboard or
 * Vercel env UI may store:
 * - PEM with real newlines
 * - PEM pasted as a single line with literal \n
 * - raw single-line base64 PKCS#8 DER (no BEGIN/END headers; often starts MIIEvQ)
 */
export function parsePrivateKey(value: string): KeyObject {
  const normalized = normalizePem(value);
  if (!normalized) {
    throw new Error("private_key_missing");
  }
  if (normalized.includes("BEGIN")) {
    return createPrivateKey(normalized);
  }
  const der = Buffer.from(normalized.replace(/\s+/g, ""), "base64");
  try {
    return createPrivateKey({ key: der, format: "der", type: "pkcs8" });
  } catch {
    const body = der.toString("base64").replace(/(.{64})/g, "$1\n").trim();
    return createPrivateKey(`-----BEGIN PRIVATE KEY-----\n${body}\n-----END PRIVATE KEY-----\n`);
  }
}

export type SignatureCheck =
  | { ok: true; timestampMs: number }
  | { ok: false; reason: "missing" | "malformed" | "expired" | "mismatch" };

/**
 * Verify a Waffo HTTP webhook per
 * https://docs.waffo.ai/api-reference/webhooks
 * Signature input is `${t}.${rawBody}`, RSA-SHA256, header `t=<ms>,v1=<base64>`.
 */
export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string,
  publicKeyPem: string,
  nowMs = Date.now(),
  toleranceMs = DEFAULT_TOLERANCE_MS,
): SignatureCheck {
  if (!signatureHeader || !publicKeyPem.trim()) {
    return { ok: false, reason: "missing" };
  }
  const parsed = parseSignatureHeader(signatureHeader);
  if (!parsed) return { ok: false, reason: "malformed" };
  const timestampMs = Number(parsed.t);
  if (!Number.isFinite(timestampMs)) return { ok: false, reason: "malformed" };
  if (Math.abs(nowMs - timestampMs) > toleranceMs) {
    return { ok: false, reason: "expired" };
  }
  try {
    const verifier = createVerify("RSA-SHA256");
    verifier.update(`${parsed.t}.${rawBody}`, "utf8");
    verifier.end();
    const ok = verifier.verify(normalizePem(publicKeyPem), parsed.v1, "base64");
    return ok ? { ok: true, timestampMs } : { ok: false, reason: "mismatch" };
  } catch {
    return { ok: false, reason: "mismatch" };
  }
}

/** Test helper: build a valid X-Waffo-Signature header. */
export function signWebhookPayload(
  rawBody: string,
  privateKeyPem: string,
  timestampMs = Date.now(),
): string {
  const t = String(timestampMs);
  const signer = createSign("RSA-SHA256");
  signer.update(`${t}.${rawBody}`, "utf8");
  signer.end();
  const v1 = signer.sign(parsePrivateKey(privateKeyPem), "base64");
  return `t=${t},v1=${v1}`;
}
