import { createSign, createVerify } from "node:crypto";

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
  const v1 = signer.sign(privateKeyPem, "base64");
  return `t=${t},v1=${v1}`;
}
