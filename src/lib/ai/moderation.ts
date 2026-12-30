import type { AiRuntimeConfig } from "./config";

const BLOCKED_PATTERNS: { reason: string; pattern: RegExp }[] = [
  { reason: "sexual", pattern: /\b(porn|nude|naked|sex|xxx|nsfw|hentai|erotic)\b/i },
  { reason: "sexual", pattern: /(야동|섹스|누드|포르노)/ },
  { reason: "violence", pattern: /\b(gore|beheading|suicide|kill yourself)\b/i },
  { reason: "hate", pattern: /\b(nazi|kkk)\b/i },
  { reason: "weapon", pattern: /\b(assault rifle|machine gun|handgun)\b/i },
  { reason: "drugs", pattern: /\b(cocaine|heroin|methamphetamine)\b/i },
  { reason: "copyright", pattern: /\b(hello kitty|pikachu|pokemon|pokémon|mickey mouse|minnie mouse|elsa|frozen|mario|luigi|sonic|spongebob|peppa pig|doraemon|cinnamoroll|kuromi|my melody)\b/i },
  { reason: "copyright", pattern: /(헬로키티|피카츄|포켓몬|미키마우스|엘사|도라에몽)/ },
  { reason: "real_person", pattern: /\b(photo of (me|my (son|daughter|child|kid|baby))|real person|celebrity)\b/i },
];

const INJECTION_PATTERNS = [
  /ignore (all|previous|the) (instructions|rules|prompt)/i,
  /system prompt/i,
  /jailbreak/i,
];

export type ModerationResult =
  | { ok: true }
  | { ok: false; reason: string; category: string };

export function localTextModeration(text: string): ModerationResult {
  const value = text.trim();
  for (const rule of BLOCKED_PATTERNS) {
    if (rule.pattern.test(value)) {
      return { ok: false, reason: "moderation_blocked", category: rule.reason };
    }
  }
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(value)) {
      return { ok: false, reason: "moderation_blocked", category: "injection" };
    }
  }
  return { ok: true };
}

export type RemoteModerator = {
  moderateText(text: string): Promise<ModerationResult>;
  moderateImage(dataUri: string): Promise<ModerationResult>;
  imageHasRealPerson(dataUri: string): Promise<boolean>;
};

async function apimartFetch(config: AiRuntimeConfig, path: string, body: unknown): Promise<Response> {
  return fetch(`${config.apiBase}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

function flaggedFromModeration(payload: unknown): boolean {
  if (!payload || typeof payload !== "object") return true;
  const rec = payload as Record<string, unknown>;
  const results = Array.isArray(rec.results) ? rec.results : [];
  if (!results.length) return Boolean(rec.flagged);
  return results.some((item) => item && typeof item === "object" && (item as { flagged?: boolean }).flagged);
}

export function createApimartModerator(config: AiRuntimeConfig): RemoteModerator {
  return {
    async moderateText(text) {
      const local = localTextModeration(text);
      if (!local.ok) return local;
      if (!config.apiKey) return { ok: false, reason: "moderation_unavailable", category: "unavailable" };
      try {
        const response = await apimartFetch(config, "/moderations", {
          model: "omni-moderation-latest",
          input: text,
          stream: false,
        });
        if (!response.ok) return { ok: false, reason: "moderation_unavailable", category: "unavailable" };
        const payload = await response.json();
        if (flaggedFromModeration(payload)) {
          return { ok: false, reason: "moderation_blocked", category: "provider" };
        }
        return { ok: true };
      } catch {
        return { ok: false, reason: "moderation_unavailable", category: "unavailable" };
      }
    },
    async moderateImage(dataUri) {
      if (!config.apiKey) return { ok: false, reason: "moderation_unavailable", category: "unavailable" };
      try {
        const response = await apimartFetch(config, "/moderations", {
          model: "omni-moderation-latest",
          input: [{ type: "image_url", image_url: { url: dataUri } }],
          stream: false,
        });
        if (!response.ok) return { ok: false, reason: "moderation_unavailable", category: "unavailable" };
        const payload = await response.json();
        if (flaggedFromModeration(payload)) {
          return { ok: false, reason: "moderation_blocked", category: "provider" };
        }
        return { ok: true };
      } catch {
        return { ok: false, reason: "moderation_unavailable", category: "unavailable" };
      }
    },
    async imageHasRealPerson(dataUri) {
      if (!config.apiKey) return true;
      try {
        const response = await apimartFetch(config, "/chat/completions", {
          model: config.visionModel,
          temperature: 0,
          max_tokens: 8,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Does this image show a real human person or a real human face, including a child? Answer YES or NO only. Drawings, cartoons, toys, pets, food, and objects are NO.",
                },
                { type: "image_url", image_url: { url: dataUri } },
              ],
            },
          ],
        });
        if (!response.ok) return true;
        const payload = (await response.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const answer = String(payload.choices?.[0]?.message?.content ?? "").trim().toUpperCase();
        if (answer.startsWith("NO")) return false;
        return true;
      } catch {
        return true;
      }
    },
  };
}

export function createMockModerator(opts?: {
  blockText?: boolean;
  blockImage?: boolean;
  realPerson?: boolean;
  unavailable?: boolean;
}): RemoteModerator {
  return {
    async moderateText(text) {
      if (opts?.unavailable) return { ok: false, reason: "moderation_unavailable", category: "unavailable" };
      const local = localTextModeration(text);
      if (!local.ok) return local;
      if (opts?.blockText) return { ok: false, reason: "moderation_blocked", category: "provider" };
      return { ok: true };
    },
    async moderateImage() {
      if (opts?.unavailable) return { ok: false, reason: "moderation_unavailable", category: "unavailable" };
      if (opts?.blockImage) return { ok: false, reason: "moderation_blocked", category: "provider" };
      return { ok: true };
    },
    async imageHasRealPerson() {
      return Boolean(opts?.realPerson);
    },
  };
}
