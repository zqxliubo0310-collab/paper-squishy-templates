import { randomBytes } from "node:crypto";
import type { WaffoMode } from "../payment/config";
import type { AiRuntimeConfig } from "./config";

export type CreditLot = {
  id: string;
  remaining: number;
  expiresAt: number;
  orderId: string;
};

export type WalletRecord = {
  id: string;
  credits: number;
  lots: CreditLot[];
  freeUsed: boolean;
  createdAt: number;
  updatedAt: number;
};

export type LedgerEntry = {
  id: string;
  walletId: string;
  type: "grant" | "reserve" | "settle" | "refund" | "revoke" | "free";
  amount: number;
  ref?: string;
  orderId?: string;
  jobId?: string;
  createdAt: number;
};

export type AiJobRecord = {
  id: string;
  walletId: string;
  status: "running" | "succeeded" | "failed" | "rejected";
  creditType: "free" | "paid";
  createdAt: number;
  expiresAt: number;
  error?: string;
};

export type AiCheckoutRecord = {
  ref: string;
  walletId: string;
  pack: string;
  lang: "en" | "ko";
  createdAt: number;
};

export interface AiStore {
  getWallet(id: string): Promise<WalletRecord | null>;
  putWallet(wallet: WalletRecord): Promise<void>;
  createWallet(): Promise<WalletRecord>;
  grantCredits(input: {
    walletId: string;
    orderId: string;
    credits: number;
    expiresAt: number;
  }): Promise<{ granted: boolean; wallet: WalletRecord }>;
  reserveCredit(walletId: string, now: number): Promise<{ ok: true; lotId: string } | { ok: false }>;
  refundCredit(walletId: string, lotId: string): Promise<void>;
  markFreeUsed(walletId: string): Promise<boolean>;
  restoreFreeTry(walletId: string): Promise<void>;
  claimGrant(mode: WaffoMode, orderId: string): Promise<boolean>;
  hasGrant(mode: WaffoMode, orderId: string): Promise<boolean>;
  putCheckout(record: AiCheckoutRecord): Promise<void>;
  getCheckout(ref: string): Promise<AiCheckoutRecord | null>;
  putJob(job: AiJobRecord): Promise<void>;
  getJob(id: string): Promise<AiJobRecord | null>;
  addSpend(kind: "trial" | "paid", usd: number, day: string): Promise<{ trial: number; total: number }>;
  getSpend(day: string): Promise<{ trial: number; total: number }>;
  hitRateLimit(key: string, limit: number, windowSec: number): Promise<boolean>;
  appendLedger(entry: LedgerEntry): Promise<void>;
  bindOrderWallet(orderId: string, walletId: string, email: string): Promise<void>;
  findWalletByOrder(orderId: string, email: string): Promise<string | null>;
}

function newId(prefix: string): string {
  return `${prefix}_${randomBytes(16).toString("hex")}`;
}

function emptyWallet(id = newId("wal")): WalletRecord {
  const now = Date.now();
  return { id, credits: 0, lots: [], freeUsed: false, createdAt: now, updatedAt: now };
}

function usableLots(wallet: WalletRecord, now: number): CreditLot[] {
  return wallet.lots
    .filter((lot) => lot.remaining > 0 && lot.expiresAt > now)
    .sort((a, b) => a.expiresAt - b.expiresAt);
}

function recomputeCredits(wallet: WalletRecord, now: number): void {
  wallet.credits = usableLots(wallet, now).reduce((sum, lot) => sum + lot.remaining, 0);
  wallet.updatedAt = now;
}

export function createMemoryAiStore(): AiStore {
  const wallets = new Map<string, WalletRecord>();
  const grants = new Set<string>();
  const checkouts = new Map<string, AiCheckoutRecord>();
  const jobs = new Map<string, AiJobRecord>();
  const spend = new Map<string, { trial: number; total: number }>();
  const rates = new Map<string, { count: number; resetAt: number }>();
  const orders = new Map<string, { walletId: string; email: string }>();
  const ledger: LedgerEntry[] = [];

  const store: AiStore = {
    async getWallet(id) {
      const wallet = wallets.get(id);
      return wallet ? structuredClone(wallet) : null;
    },
    async putWallet(wallet) {
      wallets.set(wallet.id, structuredClone(wallet));
    },
    async createWallet() {
      const wallet = emptyWallet();
      wallets.set(wallet.id, wallet);
      return structuredClone(wallet);
    },
    async grantCredits({ walletId, orderId, credits, expiresAt }) {
      const wallet = wallets.get(walletId) ?? emptyWallet(walletId);
      if (wallet.lots.some((lot) => lot.orderId === orderId)) {
        recomputeCredits(wallet, Date.now());
        wallets.set(wallet.id, wallet);
        return { granted: false, wallet: structuredClone(wallet) };
      }
      wallet.lots.push({ id: newId("lot"), remaining: credits, expiresAt, orderId });
      recomputeCredits(wallet, Date.now());
      wallets.set(wallet.id, wallet);
      return { granted: true, wallet: structuredClone(wallet) };
    },
    async reserveCredit(walletId, now) {
      const wallet = wallets.get(walletId);
      if (!wallet) return { ok: false };
      const lots = usableLots(wallet, now);
      const lot = lots[0];
      if (!lot) return { ok: false };
      lot.remaining -= 1;
      recomputeCredits(wallet, now);
      wallets.set(wallet.id, wallet);
      return { ok: true, lotId: lot.id };
    },
    async refundCredit(walletId, lotId) {
      const wallet = wallets.get(walletId);
      if (!wallet) return;
      const lot = wallet.lots.find((item) => item.id === lotId);
      if (lot) lot.remaining += 1;
      recomputeCredits(wallet, Date.now());
      wallets.set(wallet.id, wallet);
    },
    async markFreeUsed(walletId) {
      const wallet = wallets.get(walletId) ?? emptyWallet(walletId);
      if (wallet.freeUsed) return false;
      wallet.freeUsed = true;
      wallet.updatedAt = Date.now();
      wallets.set(wallet.id, wallet);
      return true;
    },
    async restoreFreeTry(walletId) {
      const wallet = wallets.get(walletId);
      if (!wallet) return;
      wallet.freeUsed = false;
      wallet.updatedAt = Date.now();
      wallets.set(wallet.id, wallet);
    },
    async claimGrant(mode, orderId) {
      const key = `${mode}:${orderId}`;
      if (grants.has(key)) return false;
      grants.add(key);
      return true;
    },
    async hasGrant(mode, orderId) {
      return grants.has(`${mode}:${orderId}`);
    },
    async putCheckout(record) {
      checkouts.set(record.ref, record);
    },
    async getCheckout(ref) {
      return checkouts.get(ref) ?? null;
    },
    async putJob(job) {
      jobs.set(job.id, job);
    },
    async getJob(id) {
      return jobs.get(id) ?? null;
    },
    async addSpend(kind, usd, day) {
      const current = spend.get(day) ?? { trial: 0, total: 0 };
      if (kind === "trial") current.trial += usd;
      current.total += usd;
      spend.set(day, current);
      return { ...current };
    },
    async getSpend(day) {
      return { ...(spend.get(day) ?? { trial: 0, total: 0 }) };
    },
    async hitRateLimit(key, limit, windowSec) {
      const now = Date.now();
      const current = rates.get(key);
      if (!current || current.resetAt <= now) {
        rates.set(key, { count: 1, resetAt: now + windowSec * 1000 });
        return false;
      }
      current.count += 1;
      return current.count > limit;
    },
    async appendLedger(entry) {
      ledger.push(entry);
    },
    async bindOrderWallet(orderId, walletId, email) {
      orders.set(orderId, { walletId, email: email.trim().toLowerCase() });
    },
    async findWalletByOrder(orderId, email) {
      const found = orders.get(orderId);
      if (!found) return null;
      if (found.email !== email.trim().toLowerCase()) return null;
      return found.walletId;
    },
  };
  return store;
}

type RedisValue = string | number | null;

class UpstashRedis {
  constructor(
    private url: string,
    private token: string,
  ) {}

  async cmd<T = RedisValue>(...args: (string | number)[]): Promise<T> {
    const response = await fetch(this.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
    });
    if (!response.ok) throw new Error("redis_error");
    const payload = (await response.json()) as { result: T };
    return payload.result;
  }
}

export function createRedisAiStore(config: AiRuntimeConfig): AiStore {
  const redis = new UpstashRedis(config.redisUrl, config.redisToken);
  const prefix = `ai:${config.mode}`;
  const walletKey = (id: string) => `${prefix}:wallet:${id}`;
  const grantKey = (orderId: string) => `${prefix}:grant:${orderId}`;
  const checkoutKey = (ref: string) => `${prefix}:checkout:${ref}`;
  const jobKey = (id: string) => `${prefix}:job:${id}`;
  const spendKey = (day: string) => `${prefix}:spend:${day}`;
  const rateKey = (key: string) => `${prefix}:rate:${key}`;
  const orderKey = (orderId: string) => `${prefix}:order:${orderId}`;

  async function readWallet(id: string): Promise<WalletRecord | null> {
    const raw = await redis.cmd<string | null>("GET", walletKey(id));
    if (!raw) return null;
    return JSON.parse(raw) as WalletRecord;
  }

  async function writeWallet(wallet: WalletRecord): Promise<void> {
    await redis.cmd("SET", walletKey(wallet.id), JSON.stringify(wallet));
  }

  return {
    async getWallet(id) {
      return readWallet(id);
    },
    async putWallet(wallet) {
      await writeWallet(wallet);
    },
    async createWallet() {
      const wallet = emptyWallet();
      await writeWallet(wallet);
      return wallet;
    },
    async grantCredits({ walletId, orderId, credits, expiresAt }) {
      const wallet = (await readWallet(walletId)) ?? emptyWallet(walletId);
      if (wallet.lots.some((lot) => lot.orderId === orderId)) {
        recomputeCredits(wallet, Date.now());
        await writeWallet(wallet);
        return { granted: false, wallet };
      }
      wallet.lots.push({ id: newId("lot"), remaining: credits, expiresAt, orderId });
      recomputeCredits(wallet, Date.now());
      await writeWallet(wallet);
      return { granted: true, wallet };
    },
    async reserveCredit(walletId, now) {
      const wallet = await readWallet(walletId);
      if (!wallet) return { ok: false };
      const lot = usableLots(wallet, now)[0];
      if (!lot) return { ok: false };
      lot.remaining -= 1;
      recomputeCredits(wallet, now);
      await writeWallet(wallet);
      return { ok: true, lotId: lot.id };
    },
    async refundCredit(walletId, lotId) {
      const wallet = await readWallet(walletId);
      if (!wallet) return;
      const lot = wallet.lots.find((item) => item.id === lotId);
      if (lot) lot.remaining += 1;
      recomputeCredits(wallet, Date.now());
      await writeWallet(wallet);
    },
    async markFreeUsed(walletId) {
      const wallet = (await readWallet(walletId)) ?? emptyWallet(walletId);
      if (wallet.freeUsed) return false;
      wallet.freeUsed = true;
      wallet.updatedAt = Date.now();
      await writeWallet(wallet);
      return true;
    },
    async restoreFreeTry(walletId) {
      const wallet = await readWallet(walletId);
      if (!wallet) return;
      wallet.freeUsed = false;
      wallet.updatedAt = Date.now();
      await writeWallet(wallet);
    },
    async claimGrant(mode, orderId) {
      const result = await redis.cmd<string | null>("SET", `${prefix}:grant:${mode}:${orderId}`, "1", "NX");
      return result === "OK";
    },
    async hasGrant(mode, orderId) {
      const value = await redis.cmd<string | null>("GET", grantKey(orderId));
      return Boolean(value);
    },
    async putCheckout(record) {
      await redis.cmd("SET", checkoutKey(record.ref), JSON.stringify(record), "EX", 60 * 60 * 24 * 14);
    },
    async getCheckout(ref) {
      const raw = await redis.cmd<string | null>("GET", checkoutKey(ref));
      return raw ? (JSON.parse(raw) as AiCheckoutRecord) : null;
    },
    async putJob(job) {
      const ttl = Math.max(60, Math.ceil((job.expiresAt - Date.now()) / 1000));
      await redis.cmd("SET", jobKey(job.id), JSON.stringify(job), "EX", ttl);
    },
    async getJob(id) {
      const raw = await redis.cmd<string | null>("GET", jobKey(id));
      return raw ? (JSON.parse(raw) as AiJobRecord) : null;
    },
    async addSpend(kind, usd, day) {
      if (kind === "trial") await redis.cmd("INCRBYFLOAT", `${spendKey(day)}:trial`, usd);
      await redis.cmd("INCRBYFLOAT", `${spendKey(day)}:total`, usd);
      await redis.cmd("EXPIRE", `${spendKey(day)}:trial`, 60 * 60 * 48);
      await redis.cmd("EXPIRE", `${spendKey(day)}:total`, 60 * 60 * 48);
      return this.getSpend(day);
    },
    async getSpend(day) {
      const trial = Number((await redis.cmd<string | null>("GET", `${spendKey(day)}:trial`)) ?? 0);
      const total = Number((await redis.cmd<string | null>("GET", `${spendKey(day)}:total`)) ?? 0);
      return { trial, total };
    },
    async hitRateLimit(key, limit, windowSec) {
      const count = Number(await redis.cmd<number>("INCR", rateKey(key)));
      if (count === 1) await redis.cmd("EXPIRE", rateKey(key), windowSec);
      return count > limit;
    },
    async appendLedger(entry) {
      await redis.cmd("LPUSH", `${prefix}:ledger:${entry.walletId}`, JSON.stringify(entry));
    },
    async bindOrderWallet(orderId, walletId, email) {
      await redis.cmd("SET", orderKey(orderId), JSON.stringify({ walletId, email: email.trim().toLowerCase() }));
    },
    async findWalletByOrder(orderId, email) {
      const raw = await redis.cmd<string | null>("GET", orderKey(orderId));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { walletId: string; email: string };
      if (parsed.email !== email.trim().toLowerCase()) return null;
      return parsed.walletId;
    },
  };
}

let memorySingleton: AiStore | null = null;

export function defaultAiStore(config: AiRuntimeConfig): AiStore {
  if (config.redisUrl && config.redisToken) return createRedisAiStore(config);
  if (!memorySingleton) memorySingleton = createMemoryAiStore();
  return memorySingleton;
}

export function utcDay(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10);
}

export { newId as newAiId };
