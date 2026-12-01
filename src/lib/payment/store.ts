import { get as blobGet, put as blobPut } from "@vercel/blob";
import { readFile } from "node:fs/promises";
import path from "node:path";

export type InboxStatus = "pending" | "recorded";

export type InboxRecord = {
  eventType: string;
  eventId: string;
  orderId: string;
  email: string;
  ref?: string;
  status: InboxStatus;
  updatedAt: string;
};

export type PaidOrderRecord = {
  status: "pending" | "paid";
  ref: string;
  orderId?: string;
  email?: string;
  eventId?: string;
  source?: "webhook" | "graphql" | "checkout";
  createdAt: string;
  paidAt?: string;
  /** Official identifiers a buyer may present: Waffo order id, payment id, merchant external id, cashier confirmation number. */
  aliases?: string[];
};

function orderLookupKeys(record: PaidOrderRecord): string[] {
  const keys = new Set<string>();
  const add = (value?: string) => {
    const trimmed = value?.trim();
    if (trimmed) keys.add(trimmed);
  };
  add(record.orderId);
  add(record.ref);
  add(record.eventId);
  for (const alias of record.aliases ?? []) add(alias);
  return [...keys];
}

export type PackSource = {
  stream: ReadableStream<Uint8Array> | Buffer;
  contentType: string;
  filename: string;
  size?: number;
};

export interface FulfillmentStore {
  getInbox(eventType: string, eventId: string): Promise<InboxRecord | null>;
  claimInbox(record: InboxRecord): Promise<"created" | "exists">;
  markInboxRecorded(record: InboxRecord): Promise<void>;
  isRevoked(orderId: string): Promise<boolean>;
  markRevoked(orderId: string): Promise<void>;
  getPack(): Promise<PackSource | null>;
  putCheckoutRef(ref: string, record: PaidOrderRecord): Promise<void>;
  getRef(ref: string): Promise<PaidOrderRecord | null>;
  putPaidOrder(record: PaidOrderRecord): Promise<void>;
  getOrder(orderId: string): Promise<PaidOrderRecord | null>;
}

function inboxPath(eventType: string, eventId: string): string {
  return `payment/inbox/${encodeURIComponent(eventType)}/${encodeURIComponent(eventId)}.json`;
}

function revokedPath(orderId: string): string {
  return `payment/revoked/${encodeURIComponent(orderId)}.json`;
}

function refPath(ref: string): string {
  return `payment/refs/${encodeURIComponent(ref)}.json`;
}

function orderPath(orderId: string): string {
  return `payment/orders/${encodeURIComponent(orderId)}.json`;
}

export function createMemoryStore(opts?: {
  pack?: Buffer;
  filename?: string;
}): FulfillmentStore & {
  inbox: Map<string, InboxRecord>;
  revoked: Set<string>;
  refs: Map<string, PaidOrderRecord>;
  orders: Map<string, PaidOrderRecord>;
} {
  const inbox = new Map<string, InboxRecord>();
  const revoked = new Set<string>();
  const refs = new Map<string, PaidOrderRecord>();
  const orders = new Map<string, PaidOrderRecord>();
  const keyOf = (eventType: string, eventId: string) => `${eventType}:${eventId}`;
  const filename = opts?.filename ?? "christmas-complete-pack.zip";
  const pack = opts?.pack ?? Buffer.from("PK\u0003\u0004-test-zip");
  return {
    inbox,
    revoked,
    refs,
    orders,
    async getInbox(eventType, eventId) {
      return inbox.get(keyOf(eventType, eventId)) ?? null;
    },
    async claimInbox(record) {
      const key = keyOf(record.eventType, record.eventId);
      if (inbox.has(key)) return "exists";
      inbox.set(key, { ...record, status: "pending" });
      return "created";
    },
    async markInboxRecorded(record) {
      inbox.set(keyOf(record.eventType, record.eventId), {
        ...record,
        status: "recorded",
        updatedAt: new Date().toISOString(),
      });
    },
    async isRevoked(orderId) {
      return revoked.has(orderId);
    },
    async markRevoked(orderId) {
      revoked.add(orderId);
    },
    async getPack() {
      return {
        stream: pack,
        contentType: "application/zip",
        filename,
        size: pack.byteLength,
      };
    },
    async putCheckoutRef(ref, record) {
      refs.set(ref, record);
    },
    async getRef(ref) {
      return refs.get(ref) ?? null;
    },
    async putPaidOrder(record) {
      if (record.ref) refs.set(record.ref, record);
      for (const key of orderLookupKeys(record)) orders.set(key, record);
    },
    async getOrder(orderId) {
      return orders.get(orderId) ?? null;
    },
  };
}

async function readJsonBlob<T>(pathname: string): Promise<T | null> {
  const result = await blobGet(pathname, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  const text = await new Response(result.stream).text();
  return JSON.parse(text) as T;
}

function isAlreadyExistsError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /already exists|already exist|conflict|precondition/i.test(message);
}

async function writeJson(pathname: string, data: unknown, overwrite: boolean): Promise<void> {
  try {
    await blobPut(pathname, JSON.stringify(data), {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: overwrite,
      contentType: "application/json",
    });
  } catch (error) {
    if (!overwrite && isAlreadyExistsError(error)) return;
    throw error;
  }
}

export function createBlobStore(opts: {
  packPathname: string;
  packFilename: string;
  localPackPath?: string;
}): FulfillmentStore {
  return {
    async getInbox(eventType, eventId) {
      try {
        return await readJsonBlob<InboxRecord>(inboxPath(eventType, eventId));
      } catch {
        return null;
      }
    },
    async claimInbox(record) {
      try {
        await blobPut(inboxPath(record.eventType, record.eventId), JSON.stringify(record), {
          access: "private",
          addRandomSuffix: false,
          allowOverwrite: false,
          contentType: "application/json",
        });
        return "created";
      } catch (error) {
        if (isAlreadyExistsError(error)) return "exists";
        throw error;
      }
    },
    async markInboxRecorded(record) {
      await writeJson(
        inboxPath(record.eventType, record.eventId),
        { ...record, status: "recorded", updatedAt: new Date().toISOString() },
        true,
      );
    },
    async isRevoked(orderId) {
      try {
        const result = await blobGet(revokedPath(orderId), { access: "private", useCache: false });
        return Boolean(result && result.statusCode === 200);
      } catch {
        return false;
      }
    },
    async markRevoked(orderId) {
      await writeJson(revokedPath(orderId), { orderId, revokedAt: new Date().toISOString() }, true);
    },
    async getPack() {
      const result = await blobGet(opts.packPathname, { access: "private", useCache: false });
      if (result && result.statusCode === 200 && result.stream) {
        return {
          stream: result.stream,
          contentType: result.blob.contentType || "application/zip",
          filename: opts.packFilename,
          size: result.blob.size,
        };
      }
      if (opts.localPackPath) {
        const buf = await readFile(path.resolve(opts.localPackPath));
        return {
          stream: buf,
          contentType: "application/zip",
          filename: opts.packFilename,
          size: buf.byteLength,
        };
      }
      return null;
    },
    async putCheckoutRef(ref, record) {
      await writeJson(refPath(ref), record, false);
    },
    async getRef(ref) {
      try {
        return await readJsonBlob<PaidOrderRecord>(refPath(ref));
      } catch {
        return null;
      }
    },
    async putPaidOrder(record) {
      if (record.ref) await writeJson(refPath(record.ref), record, true);
      for (const key of orderLookupKeys(record)) {
        await writeJson(orderPath(key), record, true);
      }
    },
    async getOrder(orderId) {
      try {
        return await readJsonBlob<PaidOrderRecord>(orderPath(orderId));
      } catch {
        return null;
      }
    },
  };
}

export function defaultStore(config: { blobPackPathname: string; packFilename: string }): FulfillmentStore {
  if (process.env.PAYMENT_STORE === "memory") {
    return createMemoryStore({ filename: config.packFilename });
  }
  return createBlobStore({
    packPathname: config.blobPackPathname,
    packFilename: config.packFilename,
    localPackPath: process.env.PAID_PACK_PATH,
  });
}
