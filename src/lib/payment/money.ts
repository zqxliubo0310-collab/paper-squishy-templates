/** Convert a decimal money string or number like "9.99" or 9.99 to integer cents. */
export function moneyToCents(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.round(value * 100);
  }
  if (typeof value !== "string") return null;
  const trimmed = value.trim().replace(/,/g, "");
  if (!/^-?\d+(\.\d{1,4})?$/.test(trimmed)) return null;
  const negative = trimmed.startsWith("-");
  const [whole, frac = ""] = trimmed.replace("-", "").split(".");
  const cents = Number(whole) * 100 + Number((frac + "00").slice(0, 2));
  if (!Number.isFinite(cents)) return null;
  return negative ? -cents : cents;
}

export function normalizeCurrency(value: unknown): string {
  return typeof value === "string" ? value.trim().toUpperCase() : "";
}

/**
 * Match the product list price in USD. Tax can make `amount` / `chargedAmount`
 * higher than the list price, so we prefer listPrice.subtotal or listPrice.total when present.
 */
export function amountMatches(
  data: Record<string, unknown>,
  expectedCents: number,
  expectedCurrency: string,
): boolean {
  if (normalizeCurrency(data.currency) !== expectedCurrency.toUpperCase()) {
    return false;
  }
  const candidates: unknown[] = [];
  const listPrice = data.listPrice;
  if (listPrice && typeof listPrice === "object") {
    const lp = listPrice as Record<string, unknown>;
    if (lp.subtotal != null) candidates.push(lp.subtotal);
    if (lp.total != null) candidates.push(lp.total);
  }
  if (candidates.length === 0) {
    if (data.amount != null) candidates.push(data.amount);
    if (data.chargedAmount != null) candidates.push(data.chargedAmount);
  }
  return candidates.some((value) => moneyToCents(value) === expectedCents);
}
