import { get as blobGet, put as blobPut } from "@vercel/blob";
import type { AiRuntimeConfig } from "./config";

const memoryFiles = new Map<string, Buffer>();

function pathname(mode: string, jobId: string, name: string): string {
  return `ai-designer/${mode}/${jobId}/${name}`;
}

export async function saveAiFile(
  config: AiRuntimeConfig,
  jobId: string,
  name: string,
  bytes: Buffer,
  contentType: string,
): Promise<void> {
  const key = pathname(config.mode, jobId, name);
  memoryFiles.set(key, bytes);
  if (!process.env.BLOB_READ_WRITE_TOKEN) return;
  await blobPut(key, bytes, {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType,
  });
}

export async function readAiFile(
  config: AiRuntimeConfig,
  jobId: string,
  name: string,
): Promise<Buffer | null> {
  const key = pathname(config.mode, jobId, name);
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const result = await blobGet(key, { access: "private", useCache: false });
      if (result && result.statusCode === 200 && result.stream) {
        return Buffer.from(await new Response(result.stream).arrayBuffer());
      }
    } catch {
      // Fall through to the in-memory copy used by tests and local runs.
    }
  }
  return memoryFiles.get(key) ?? null;
}

export function previewDataUri(png: Buffer): string {
  return `data:image/png;base64,${png.toString("base64")}`;
}
