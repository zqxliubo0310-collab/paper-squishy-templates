import { get as blobGet, put as blobPut } from "@vercel/blob";
import { readFile } from "node:fs/promises";
import path from "node:path";

export type InboxStatus = "pending" | "fulfilled";

export type InboxRecord = {
  eventType: string;
  eventId: string;
  orderId: string;
  email: string;
  status: InboxStatus;
  updatedAt: string;
};

export type PackSource = {
  stream: ReadableStream<Uint8Array> | Buffer;
  contentType: string;
  filename: string;
  size?: number;
};

export interface FulfillmentStore {
  getInbox(eventType: string, eventId: string): Promise<InboxRecord | null>;
  claimInbox(record: InboxRecord): Promise<"created" | "exists">;
  markFulfilled(record: InboxRecord): Promise<void>;
  isRevoked(orderId: string): Promise<boolean>;
  markRevoked(orderId: string): Promise<void>;
  getPack(): Promise<PackSource | null>;
}

function inboxPath(eventType: string, eventId: string): string {
  return `payment/inbox/${encodeURIComponent(eventType)}/${encodeURIComponent(eventId)}.json`;
}

function revokedPath(orderId: string): string {
  return `payment/revoked/${encodeURIComponent(orderId)}.json`;
}

export function createMemoryStore(opts?: {
  pack?: Buffer;
  filename?: string;
}): FulfillmentStore & {
  inbox: Map<string, InboxRecord>;
  revoked: Set<string>;
} {
  const inbox = new Map<string, InboxRecord>();
  const revoked = new Set<string>();
  const keyOf = (eventType: string, eventId: string) => `${eventType}:${eventId}`;
  const filename = opts?.filename ?? "christmas-complete-pack.zip";
  const pack = opts?.pack ?? Buffer.from("PK\u0003\u0004-test-zip");
  return {
    inbox,
    revoked,
    async getInbox(eventType, eventId) {
      return inbox.get(keyOf(eventType, eventId)) ?? null;
    },
    async claimInbox(record) {
      const key = keyOf(record.eventType, record.eventId);
      if (inbox.has(key)) return "exists";
      inbox.set(key, { ...record, status: "pending" });
      return "created";
    },
    async markFulfilled(record) {
      inbox.set(keyOf(record.eventType, record.eventId), {
        ...record,
        status: "fulfilled",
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
    async markFulfilled(record) {
      await blobPut(
        inboxPath(record.eventType, record.eventId),
        JSON.stringify({ ...record, status: "fulfilled", updatedAt: new Date().toISOString() }),
        {
          access: "private",
          addRandomSuffix: false,
          allowOverwrite: true,
          contentType: "application/json",
        },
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
      await blobPut(
        revokedPath(orderId),
        JSON.stringify({ orderId, revokedAt: new Date().toISOString() }),
        {
          access: "private",
          addRandomSuffix: false,
          allowOverwrite: true,
          contentType: "application/json",
        },
      );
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
