import { createHash, createSign, randomBytes } from "node:crypto";
import { parsePrivateKey } from "./signature";
import type { PaymentConfig } from "./config";
import { amountMatches } from "./money";
import { productMatches } from "./product";

export type RemoteOrder = {
  orderId: string;
  email: string;
  status: string;
  ref?: string;
  currency?: string;
  amount?: unknown;
  listPrice?: { subtotal?: unknown; total?: unknown };
  productId?: string;
  productName?: string;
  metadata?: Record<string, unknown>;
  aliases?: string[];
};

export interface WaffoClient {
  createCheckoutSession(input: {
    productId: string;
    currency: string;
    successUrl: string;
    ref: string;
  }): Promise<{ sessionId: string; checkoutUrl: string }>;
  findCompletedOrderByRef(ref: string): Promise<RemoteOrder | null>;
  findCompletedOrderById(orderId: string): Promise<RemoteOrder | null>;
}

export function createCheckoutRef(): string {
  return `psp_${randomBytes(32).toString("hex")}`;
}

export function extractCheckoutRef(data: Record<string, unknown>): string {
  if (typeof data.orderMerchantExternalId === "string" && data.orderMerchantExternalId.startsWith("psp_")) {
    return data.orderMerchantExternalId.trim();
  }
  const fromMeta = (value: unknown): string => {
    if (value && typeof value === "object") {
      const rec = value as Record<string, unknown>;
      if (typeof rec.downloadRef === "string" && rec.downloadRef.startsWith("psp_")) {
        return rec.downloadRef.trim();
      }
    }
    return "";
  };
  const metaRef = fromMeta(data.orderMetadata) || fromMeta(data.metadata);
  if (metaRef) return metaRef;
  if (typeof data.orderMerchantExternalId === "string") {
    return data.orderMerchantExternalId.trim();
  }
  return "";
}

/** Field names Waffo or a payment channel may use for a buyer-visible order number. */
const ORDER_ALIAS_KEYS = new Set([
  "orderId",
  "id",
  "paymentId",
  "eventId",
  "orderMerchantExternalId",
  "downloadRef",
  "orderNumber",
  "orderNo",
  "displayId",
  "displayOrderId",
  "confirmationNumber",
  "confirmationNo",
  "orderConfirmationNumber",
  "orderConfirmationId",
  "cashierOrderId",
  "cashierOrderNo",
  "publicOrderId",
  "orderDisplayId",
  "orderCode",
  "receiptNo",
  "receiptNumber",
  "channelOrderId",
  "businessOrderNo",
  "shortOrderNo",
  "showOrderId",
  "orderSeq",
]);

/**
 * Official or cashier-style identifiers a buyer may be shown.
 * Matches Waffo short ids (`ORD_`, `PAY_`), our checkout refs (`psp_`),
 * checkout session ids (`cs_`), and cashier confirmation numbers such as
 * `A202612011213394533347`.
 */
export function isOfficialOrderAlias(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length < 8 || trimmed.length > 128) return false;
  if (trimmed.includes("@") || /\s/.test(trimmed)) return false;
  return /^(?:(?:ORD_|PAY_|psp_|cs_)[A-Za-z0-9_-]+|A\d{15,})$/i.test(trimmed);
}

function isNamedAliasValue(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length < 6 || trimmed.length > 128) return false;
  if (trimmed.includes("@") || /\s/.test(trimmed) || trimmed.includes("/")) return false;
  if (/^\d+(\.\d+)?$/.test(trimmed)) return false;
  if (/^(STO_|MER_|PROD_|KEY_)/i.test(trimmed)) return false;
  return true;
}

export function collectOrderAliases(...sources: unknown[]): string[] {
  const ids = new Set<string>();
  const add = (value: string, named: boolean) => {
    const trimmed = value.trim();
    if (isOfficialOrderAlias(trimmed) || (named && isNamedAliasValue(trimmed))) {
      ids.add(trimmed);
    }
  };
  const walk = (value: unknown, depth: number) => {
    if (value == null || depth > 4) return;
    if (typeof value === "string") {
      add(value, false);
      return;
    }
    if (Array.isArray(value)) {
      for (const item of value) walk(item, depth + 1);
      return;
    }
    if (typeof value === "object") {
      for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
        if (typeof nested === "string") {
          add(nested, ORDER_ALIAS_KEYS.has(key));
        } else {
          walk(nested, depth + 1);
        }
      }
    }
  };
  for (const source of sources) walk(source, 0);
  return [...ids];
}

export function officialOrderIds(
  record: { orderId?: string; ref?: string; eventId?: string; aliases?: string[] },
  extra: Iterable<string> = [],
): string[] {
  const ids = new Set<string>();
  const add = (value?: string) => {
    const trimmed = value?.trim();
    if (trimmed) ids.add(trimmed);
  };
  add(record.orderId);
  add(record.ref);
  add(record.eventId);
  for (const alias of record.aliases ?? []) add(alias);
  for (const alias of extra) add(alias);
  return [...ids];
}

function isPaidStatus(status: string): boolean {
  const value = status.trim().toLowerCase();
  return value === "completed" || value === "paid";
}

export function remoteOrderQualifies(
  order: RemoteOrder,
  config: Pick<PaymentConfig, "expectedAmountCents" | "expectedCurrency" | "productId" | "expectedProductName">,
): boolean {
  if (!isPaidStatus(order.status)) return false;
  const data: Record<string, unknown> = {
    currency: order.currency ?? config.expectedCurrency,
    amount: order.amount,
    listPrice: order.listPrice,
    productId: order.productId,
    productName: order.productName,
    productMetadata: order.metadata,
  };
  if (!amountMatches(data, config.expectedAmountCents, config.expectedCurrency)) {
    return false;
  }
  return productMatches(data, config.productId, config.expectedProductName).ok;
}

function signRequest(privateKeyPem: string, method: string, path: string, timestamp: string, body: string): string {
  const bodyHash = createHash("sha256").update(body, "utf8").digest("base64");
  const canonical = `${method}\n${path}\n${timestamp}\n${bodyHash}`;
  const signer = createSign("RSA-SHA256");
  signer.update(canonical, "utf8");
  signer.end();
  return signer.sign(parsePrivateKey(privateKeyPem), "base64");
}

async function signedPost<T>(
  config: PaymentConfig,
  path: string,
  payload: unknown,
): Promise<T> {
  const body = JSON.stringify(payload);
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = signRequest(config.privateKey, "POST", path, timestamp, body);
  const response = await fetch(`${config.apiBase}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Merchant-Id": config.merchantId,
      "X-Timestamp": timestamp,
      "X-Signature": signature,
    },
    body,
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`waffo_http_${response.status}:${text.slice(0, 300)}`);
  }
  return JSON.parse(text) as T;
}

type GraphQLOrder = {
  id?: string;
  buyerEmail?: string;
  status?: string;
  currency?: string;
  orderMerchantExternalId?: string;
  metadata?: Record<string, unknown>;
  priceSnapshot?: { currency?: string; subtotal?: unknown; total?: unknown };
  productId?: string;
  product?: { id?: string };
  [key: string]: unknown;
};

function mapGraphQLOrder(order: GraphQLOrder): RemoteOrder | null {
  if (!order.id || !order.buyerEmail || !order.status) return null;
  return {
    orderId: order.id,
    email: order.buyerEmail,
    status: order.status,
    ref: order.orderMerchantExternalId,
    currency: order.currency ?? order.priceSnapshot?.currency,
    amount: order.priceSnapshot?.total,
    listPrice: order.priceSnapshot
      ? { subtotal: order.priceSnapshot.subtotal, total: order.priceSnapshot.total }
      : undefined,
    productId: order.productId ?? order.product?.id,
    metadata: order.metadata,
    aliases: collectOrderAliases(order),
  };
}

const ORDER_FIELDS = `
  id
  buyerEmail
  status
  currency
  orderMerchantExternalId
  metadata
  priceSnapshot { currency subtotal taxAmount total }
`;

/** Candidate GraphQL fields for a cashier / display order number. Official examples do not name one. */
const EXTRA_ORDER_ID_FIELDS = [
  "orderNumber",
  "orderNo",
  "displayId",
  "displayOrderId",
  "confirmationNumber",
  "confirmationNo",
  "orderConfirmationNumber",
  "orderConfirmationId",
  "cashierOrderId",
  "receiptNumber",
  "receiptNo",
  "channelOrderId",
  "publicOrderId",
  "orderDisplayId",
  "orderCode",
  "shortOrderNo",
];

const ORDER_ID_FILTERS = ["id", "orderMerchantExternalId", ...EXTRA_ORDER_ID_FIELDS];

function isUnknownGraphQLField(errors: unknown): boolean {
  const text = JSON.stringify(errors ?? "");
  return /Cannot query field|Unknown field|Unknown argument|FieldUndefined|unknown field/i.test(text);
}

export function createWaffoApiClient(config: PaymentConfig): WaffoClient {
  let includeExtraIdFields = true;

  const orderSelection = () =>
    includeExtraIdFields ? `${ORDER_FIELDS}\n${EXTRA_ORDER_ID_FIELDS.join("\n")}` : ORDER_FIELDS;

  const runOrderQuery = async (query: string, variables: Record<string, string>): Promise<RemoteOrder | null> => {
    if (!config.storeId) return null;
    const result = await signedPost<{
      data?: { onetimeOrders?: GraphQLOrder[] };
      errors?: unknown;
    }>(config, "/v1/graphql", { query, variables: { storeId: config.storeId, ...variables } });
    if (result.errors && isUnknownGraphQLField(result.errors)) {
      const error = new Error(`waffo_graphql_unknown_field:${JSON.stringify(result.errors).slice(0, 300)}`);
      (error as Error & { unknownField: boolean }).unknownField = true;
      throw error;
    }
    const orders = result.data?.onetimeOrders ?? [];
    return orders.map(mapGraphQLOrder).find((item): item is RemoteOrder => Boolean(item)) ?? null;
  };

  const queryByFilter = async (field: string, value: string): Promise<RemoteOrder | null> => {
    const build = (selection: string) =>
      `query ($storeId: String!, $id: String!) {
          onetimeOrders(storeId: $storeId, filter: { ${field}: { eq: $id } }, limit: 5) {
            ${selection}
          }
        }`;
    try {
      return await runOrderQuery(build(orderSelection()), { id: value });
    } catch (error) {
      const unknownField = Boolean((error as { unknownField?: boolean }).unknownField);
      if (!unknownField) throw error;
      if (includeExtraIdFields) {
        includeExtraIdFields = false;
        try {
          return await runOrderQuery(build(orderSelection()), { id: value });
        } catch (retryError) {
          if ((retryError as { unknownField?: boolean }).unknownField) return null;
          throw retryError;
        }
      }
      return null;
    }
  };

  return {
    async createCheckoutSession(input) {
      const result = await signedPost<{
        data?: { sessionId?: string; checkoutUrl?: string };
      }>(config, "/v1/actions/checkout/create-session", {
        productId: input.productId,
        currency: input.currency,
        successUrl: input.successUrl,
        metadata: { downloadRef: input.ref },
        orderMerchantExternalId: input.ref,
      });
      const sessionId = result.data?.sessionId;
      const checkoutUrl = result.data?.checkoutUrl;
      if (!sessionId || !checkoutUrl) {
        throw new Error("waffo_checkout_missing_url");
      }
      return { sessionId, checkoutUrl };
    },
    async findCompletedOrderByRef(ref) {
      const order = await queryByFilter("orderMerchantExternalId", ref);
      if (order) {
        return { ...order, aliases: officialOrderIds(order, [ref, ...(order.aliases ?? [])]) };
      }
      return null;
    },
    async findCompletedOrderById(orderId) {
      for (const field of ORDER_ID_FILTERS) {
        const order = await queryByFilter(field, orderId);
        if (order) {
          return { ...order, aliases: officialOrderIds(order, [orderId, ...(order.aliases ?? [])]) };
        }
      }
      return null;
    },
  };
}

export function createMemoryWaffoClient(): WaffoClient & {
  sessions: Array<{ ref: string; checkoutUrl: string; successUrl: string }>;
  orders: RemoteOrder[];
} {
  const sessions: Array<{ ref: string; checkoutUrl: string; successUrl: string }> = [];
  const orders: RemoteOrder[] = [];
  return {
    sessions,
    orders,
    async createCheckoutSession(input) {
      const session = {
        ref: input.ref,
        checkoutUrl: `https://checkout.waffo.ai/test/checkout/cs_${input.ref.slice(-8)}`,
        successUrl: input.successUrl,
      };
      sessions.push(session);
      return { sessionId: `cs_${input.ref.slice(-8)}`, checkoutUrl: session.checkoutUrl };
    },
    async findCompletedOrderByRef(ref) {
      return orders.find((order) => officialOrderIds(order).includes(ref)) ?? null;
    },
    async findCompletedOrderById(orderId) {
      return (
        orders.find((order) => officialOrderIds(order).includes(orderId)) ?? null
      );
    },
  };
}
