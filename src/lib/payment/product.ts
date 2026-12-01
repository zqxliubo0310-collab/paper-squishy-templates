/**
 * Official order.completed examples document productName and productMetadata,
 * but not productId. We accept a product id from any of these locations if present.
 * See SETUP-PAYMENTS.md for setting product metadata to the same id.
 */
export function extractProductIds(data: Record<string, unknown>): string[] {
  const ids = new Set<string>();
  const add = (value: unknown) => {
    if (typeof value === "string" && value.trim()) ids.add(value.trim());
  };
  add(data.productId);
  add(data.product_id);
  const product = data.product;
  if (product && typeof product === "object") {
    const rec = product as Record<string, unknown>;
    add(rec.id);
    add(rec.productId);
  }
  const meta = data.productMetadata;
  if (meta && typeof meta === "object") {
    const rec = meta as Record<string, unknown>;
    add(rec.productId);
    add(rec.id);
    add(rec.waffoProductId);
  }
  return [...ids];
}

export function productMatches(
  data: Record<string, unknown>,
  expectedProductId: string,
): { ok: boolean; reason?: string; found: string[] } {
  const expected = expectedProductId.trim();
  const found = extractProductIds(data);
  if (!expected) {
    return { ok: false, reason: "product_id_not_configured", found };
  }
  if (found.includes(expected)) return { ok: true, found };
  if (found.length === 0) {
    return { ok: false, reason: "product_id_missing_from_payload", found };
  }
  return { ok: false, reason: "wrong_product", found };
}
