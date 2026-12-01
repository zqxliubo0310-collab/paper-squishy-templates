import { createHash, timingSafeEqual } from "node:crypto";

/** Waffo normalizes emails with trim().toLowerCase() before storage. */
export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function emailsMatch(left: string, right: string): boolean {
  const a = createHash("sha256").update(normalizeEmail(left), "utf8").digest();
  const b = createHash("sha256").update(normalizeEmail(right), "utf8").digest();
  return timingSafeEqual(a, b);
}
