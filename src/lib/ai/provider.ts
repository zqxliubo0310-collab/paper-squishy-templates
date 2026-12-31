import type { AiRuntimeConfig } from "./config";

export type ImageGenerationInput = {
  prompt: string;
  referenceDataUri?: string;
};

export type ImageGenerationResult =
  | { ok: true; bytes: Buffer; mimeType: string }
  | { ok: false; reason: "timeout" | "no_image" | "provider_error" | "moderation_blocked" };

export interface ImageProvider {
  generate(input: ImageGenerationInput): Promise<ImageGenerationResult>;
}

const NO_COUNT_MODELS = new Set(["z-image-turbo"]);
const TEXT_ONLY_MODELS = new Set(["z-image-turbo"]);

export function modelSupportsImageCount(model: string): boolean {
  return !NO_COUNT_MODELS.has(model.trim().toLowerCase());
}

export function modelSupportsReferenceImage(model: string): boolean {
  return !TEXT_ONLY_MODELS.has(model.trim().toLowerCase());
}

export function buildImageGenerationBody(
  model: string,
  prompt: string,
  referenceDataUri?: string,
): Record<string, unknown> {
  const id = model.trim();
  if (id.toLowerCase() === "z-image-turbo") {
    return {
      model: "z-image-turbo",
      prompt: prompt.slice(0, 800),
      size: "1:1",
      resolution: "1K",
      prompt_extend: false,
      nsfw_check: false,
    };
  }
  const body: Record<string, unknown> = {
    model: id,
    prompt,
    size: "1:1",
    resolution: "2K",
    output_format: "png",
    watermark: false,
    nsfw_check: false,
  };
  if (modelSupportsImageCount(id)) body.n = 1;
  if (referenceDataUri && modelSupportsReferenceImage(id)) {
    body.image_urls = [referenceDataUri];
  }
  return body;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function firstImageUrl(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "";
  const rec = payload as Record<string, unknown>;
  const data = rec.data && typeof rec.data === "object" ? (rec.data as Record<string, unknown>) : rec;
  const result = data.result && typeof data.result === "object" ? (data.result as Record<string, unknown>) : data;
  const images = Array.isArray(result.images) ? result.images : [];
  const first = images[0];
  if (!first || typeof first !== "object") return "";
  const url = (first as { url?: unknown }).url;
  if (typeof url === "string") return url;
  if (Array.isArray(url) && typeof url[0] === "string") return url[0];
  return "";
}

function taskIdFromSubmit(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "";
  const rec = payload as Record<string, unknown>;
  const data = rec.data;
  if (Array.isArray(data) && data[0] && typeof data[0] === "object") {
    const id = (data[0] as { task_id?: unknown }).task_id;
    if (typeof id === "string") return id;
  }
  if (data && typeof data === "object") {
    const id = (data as { task_id?: unknown }).task_id;
    if (typeof id === "string") return id;
  }
  return typeof rec.task_id === "string" ? rec.task_id : "";
}

async function downloadImage(url: string): Promise<{ bytes: Buffer; mimeType: string } | null> {
  if (url.startsWith("data:")) {
    const match = url.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) return null;
    return { bytes: Buffer.from(match[2], "base64"), mimeType: match[1] };
  }
  const response = await fetch(url);
  if (!response.ok) return null;
  const mimeType = response.headers.get("content-type") || "image/png";
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!bytes.length) return null;
  return { bytes, mimeType };
}

async function readTask(config: AiRuntimeConfig, taskId: string): Promise<ImageGenerationResult | "pending"> {
  const poll = await fetch(`${config.apiBase}/tasks/${encodeURIComponent(taskId)}`, {
    headers: { Authorization: `Bearer ${config.apiKey}` },
  });
  const taskPayload = await poll.json().catch(() => null);
  const data =
    taskPayload && typeof taskPayload === "object" && (taskPayload as { data?: unknown }).data
      ? ((taskPayload as { data: Record<string, unknown> }).data)
      : (taskPayload as Record<string, unknown> | null);
  const status = String(data?.status ?? "").toLowerCase();
  if (status === "failed" || status === "cancelled" || status === "canceled") {
    return { ok: false, reason: "provider_error" };
  }
  if (status === "completed") {
    const url = firstImageUrl(taskPayload) || firstImageUrl(data);
    if (!url) return { ok: false, reason: "no_image" };
    const downloaded = await downloadImage(url);
    return downloaded ? { ok: true, ...downloaded } : { ok: false, reason: "no_image" };
  }
  return "pending";
}

export function createApimartImageProvider(
  config: AiRuntimeConfig,
  opts?: { timeoutMs?: number; pollMs?: number },
): ImageProvider {
  const timeoutMs = opts?.timeoutMs ?? 55_000;
  const pollMs = opts?.pollMs ?? 1_000;
  return {
    async generate(input) {
      if (!config.apiKey) return { ok: false, reason: "provider_error" };
      const started = Date.now();
      const body = buildImageGenerationBody(config.imageModel, input.prompt, input.referenceDataUri);
      try {
        const submit = await fetch(`${config.apiBase}/images/generations`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${config.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        });
        const submitPayload = await submit.json().catch(() => null);
        if (submit.status === 400) {
          const message = JSON.stringify(submitPayload ?? {});
          if (/nsfw|moderation/i.test(message)) return { ok: false, reason: "moderation_blocked" };
        }
        if (!submit.ok) return { ok: false, reason: "provider_error" };
        const immediate = firstImageUrl(submitPayload);
        if (immediate) {
          const downloaded = await downloadImage(immediate);
          return downloaded ? { ok: true, ...downloaded } : { ok: false, reason: "no_image" };
        }
        const taskId = taskIdFromSubmit(submitPayload);
        if (!taskId) return { ok: false, reason: "no_image" };
        while (Date.now() - started < timeoutMs) {
          const polled = await readTask(config, taskId);
          if (polled !== "pending") return polled;
          await sleep(pollMs);
        }
        return { ok: false, reason: "timeout" };
      } catch {
        return { ok: false, reason: Date.now() - started >= timeoutMs ? "timeout" : "provider_error" };
      }
    },
  };
}

export async function describeReferenceImage(
  config: AiRuntimeConfig,
  dataUri: string,
): Promise<string> {
  if (!config.apiKey) return "";
  try {
    const response = await fetch(`${config.apiBase}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.visionModel,
        temperature: 0,
        max_tokens: 80,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Describe only the main subject of this image in one short English phrase for a children's paper craft. Include the object, animal, food, or drawing and its main colors. Do not mention the background, people, names, or text.",
              },
              { type: "image_url", image_url: { url: dataUri } },
            ],
          },
        ],
      }),
    });
    if (!response.ok) return "";
    const payload = (await response.json()) as { choices?: { message?: { content?: string } }[] };
    return String(payload.choices?.[0]?.message?.content ?? "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 180);
  } catch {
    return "";
  }
}

export function createMockImageProvider(opts?: {
  fail?: "timeout" | "no_image" | "provider_error" | "moderation_blocked";
  image?: Buffer;
}): ImageProvider {
  return {
    async generate() {
      if (opts?.fail) return { ok: false, reason: opts.fail };
      const image = opts?.image ?? (await placeholderPng());
      return { ok: true, bytes: image, mimeType: "image/png" };
    },
  };
}

async function placeholderPng(): Promise<Buffer> {
  const sharp = (await import("sharp")).default;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">
    <rect width="1024" height="1024" fill="#ffffff"/>
    <ellipse cx="512" cy="540" rx="280" ry="300" fill="#f4c2c2" stroke="#1a1a1a" stroke-width="28"/>
    <circle cx="430" cy="500" r="28" fill="#1a1a1a"/>
    <circle cx="594" cy="500" r="28" fill="#1a1a1a"/>
    <ellipse cx="512" cy="620" rx="50" ry="28" fill="#e07a7a"/>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}
