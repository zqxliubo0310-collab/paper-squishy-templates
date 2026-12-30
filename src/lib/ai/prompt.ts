import { AI_PHOTO_PROMPT_PREFIX, AI_PROMPT_TEMPLATE } from "../../data/ai-designer";

const MAX_PROMPT_CHARS = 300;
const MIN_PROMPT_CHARS = 3;

export function normalizeUserPrompt(value: unknown): string {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

export function validateUserPrompt(value: unknown): { ok: true; prompt: string } | { ok: false; reason: string } {
  const prompt = normalizeUserPrompt(value);
  if (prompt.length < MIN_PROMPT_CHARS) return { ok: false, reason: "prompt_too_short" };
  if ([...prompt].length > MAX_PROMPT_CHARS) return { ok: false, reason: "prompt_too_long" };
  return { ok: true, prompt };
}

export function wrapGenerationPrompt(userInput: string, fromPhoto = false): string {
  const safe = normalizeUserPrompt(userInput).replace(/[{}]/g, "");
  const filled = AI_PROMPT_TEMPLATE.replace("{input}", safe || "a cute original character");
  return fromPhoto ? `${AI_PHOTO_PROMPT_PREFIX}${filled}` : filled;
}
