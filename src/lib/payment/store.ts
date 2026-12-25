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
  /** Paid product this checkout or order belongs to. Missing values are treated as the retired Christmas pack. */
  pack?: string;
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
  getPack(packId?: string): Promise<PackSource | null>;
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
  packs?: Record<string, { pack: Buffer; filename: string }>;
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
  const packs = opts?.packs ?? {};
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
    async getPack(packId) {
      const selected = packId && packs[packId] ? packs[packId] : { pack, filename };
      return {
        stream: selected.pack,
        contentType: "application/zip",
        filename: selected.filename,
        size: selected.pack.byteLength,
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

export type BlobPackDelivery = {
  packPathname: string;
  packFilename: string;
  localPackPath?: string;
  fallback?: () => Promise<Buffer | null>;
};

export function createBlobStore(opts: {
  packPathname: string;
  packFilename: string;
  localPackPath?: string;
  packs?: Record<string, BlobPackDelivery>;
  defaultPackId?: string;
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
    async getPack(packId) {
      const selectedId = packId || opts.defaultPackId;
      const delivery = (selectedId && opts.packs?.[selectedId]) || {
        packPathname: opts.packPathname,
        packFilename: opts.packFilename,
        localPackPath: opts.localPackPath,
      };
      try {
        const result = await blobGet(delivery.packPathname, { access: "private", useCache: false });
        if (result && result.statusCode === 200 && result.stream) {
          return {
            stream: result.stream,
            contentType: result.blob.contentType || "application/zip",
            filename: delivery.packFilename,
            size: result.blob.size,
          };
        }
      } catch {
        // Fall through to a local or generated ZIP when Blob is empty or unreachable.
      }
      if (delivery.localPackPath) {
        try {
          const buf = await readFile(path.resolve(delivery.localPackPath));
          return {
            stream: buf,
            contentType: "application/zip",
            filename: delivery.packFilename,
            size: buf.byteLength,
          };
        } catch {
          // Try the generated fallback next.
        }
      }
      if (delivery.fallback) {
        const buf = await delivery.fallback();
        if (buf) {
          return {
            stream: buf,
            contentType: "application/zip",
            filename: delivery.packFilename,
            size: buf.byteLength,
          };
        }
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

export function defaultStore(config: { blobPackPathname: string; packFilename: string; packId?: string }): FulfillmentStore {
  if (process.env.PAYMENT_STORE === "memory") {
    return createMemoryStore({ filename: config.packFilename });
  }
  const christmasPath = (process.env.BLOB_PACK_PATHNAME ?? "paid-packs/christmas-complete-pack.zip").trim()
    || "paid-packs/christmas-complete-pack.zip";
  const christmasFilename = (process.env.PACK_DOWNLOAD_FILENAME ?? "christmas-complete-pack.zip").trim()
    || "christmas-complete-pack.zip";
  const bundlePath = (process.env.BLOB_ALL_IN_ONE_PATHNAME ?? "paid-packs/paper-squishy-120-all-in-one-bundle.zip").trim()
    || "paid-packs/paper-squishy-120-all-in-one-bundle.zip";
  const bundleFilename = (process.env.ALL_IN_ONE_DOWNLOAD_FILENAME ?? "paper-squishy-120-all-in-one-bundle.zip").trim()
    || "paper-squishy-120-all-in-one-bundle.zip";
  return createBlobStore({
    packPathname: config.blobPackPathname,
    packFilename: config.packFilename,
    localPackPath: process.env.PAID_PACK_PATH,
    defaultPackId: config.packId ?? "christmas-pack",
    packs: {
      "christmas-pack": {
        packPathname: christmasPath,
        packFilename: christmasFilename,
        localPackPath: process.env.PAID_PACK_PATH,
      },
      "all-in-one-bundle": {
        packPathname: bundlePath,
        packFilename: bundleFilename,
        localPackPath: process.env.ALL_IN_ONE_PACK_PATH,
        fallback: async () => {
          const { loadAllInOneBundleZip } = await import("./bundle-pack");
          return loadAllInOneBundleZip();
        },
      },
    },
  });
}
