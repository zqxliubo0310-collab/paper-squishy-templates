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

export function createWaffoApiClient(config: PaymentConfig): WaffoClient {
  const runOrderQuery = async (query: string, variables: Record<string, string>): Promise<RemoteOrder | null> => {
    if (!config.storeId) return null;
    const result = await signedPost<{
      data?: { onetimeOrders?: GraphQLOrder[] };
      errors?: unknown;
    }>(config, "/v1/graphql", { query, variables: { storeId: config.storeId, ...variables } });
    const orders = result.data?.onetimeOrders ?? [];
    return orders.map(mapGraphQLOrder).find((item): item is RemoteOrder => Boolean(item)) ?? null;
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
      return runOrderQuery(
        `query ($storeId: String!, $ref: String!) {
          onetimeOrders(storeId: $storeId, filter: { orderMerchantExternalId: { eq: $ref } }, limit: 5) {
            ${ORDER_FIELDS}
          }
        }`,
        { ref },
      );
    },
    async findCompletedOrderById(orderId) {
      return runOrderQuery(
        `query ($storeId: String!, $id: String!) {
          onetimeOrders(storeId: $storeId, filter: { id: { eq: $id } }, limit: 5) {
            ${ORDER_FIELDS}
          }
        }`,
        { id: orderId },
      );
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
      return orders.find((order) => order.ref === ref) ?? null;
    },
    async findCompletedOrderById(orderId) {
      return orders.find((order) => order.orderId === orderId) ?? null;
    },
  };
}
