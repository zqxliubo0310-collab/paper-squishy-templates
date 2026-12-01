/**
 * Official order.completed examples document productName and productMetadata,
 * but not productId. The Waffo dashboard may also have no product metadata field,
 * so a missing product id is not a reason to reject the order.
 *
 * If any product id is present, it must match the configured pack id (this
 * rejects the older subscription product). If none is present, productName
 * must match exactly.
 */
export const DEFAULT_PACK_PRODUCT_NAME = "Christmas Paper Squishy Complete Pack";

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

export function extractProductName(data: Record<string, unknown>): string {
  if (typeof data.productName === "string" && data.productName.trim()) {
    return data.productName.trim();
  }
  const product = data.product;
  if (product && typeof product === "object") {
    const rec = product as Record<string, unknown>;
    if (typeof rec.name === "string" && rec.name.trim()) return rec.name.trim();
    if (typeof rec.productName === "string" && rec.productName.trim()) return rec.productName.trim();
  }
  return "";
}

export function productMatches(
  data: Record<string, unknown>,
  expectedProductId: string,
  expectedProductName: string,
): { ok: boolean; reason?: string; found: string[] } {
  const expectedId = expectedProductId.trim();
  const expectedName = expectedProductName.trim();
  const found = extractProductIds(data);
  if (found.length > 0) {
    if (expectedId && found.includes(expectedId)) return { ok: true, found };
    return { ok: false, reason: "wrong_product", found };
  }
  const name = extractProductName(data);
  if (expectedName && name === expectedName) return { ok: true, found };
  if (!name) return { ok: false, reason: "product_identity_missing_from_payload", found };
  return { ok: false, reason: "wrong_product_name", found };
}
