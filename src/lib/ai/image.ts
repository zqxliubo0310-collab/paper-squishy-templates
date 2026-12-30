import sharp from "sharp";

export type ProcessedArtwork = {
  frontColor: Buffer;
  backColor: Buffer;
  frontOutline: Buffer;
  backOutline: Buffer;
  width: number;
  height: number;
};

const MAX_EDGE = 1024;
const WHITE = 245;

function isNearWhite(r: number, g: number, b: number): boolean {
  return r >= WHITE && g >= WHITE && b >= WHITE;
}

export async function processGeneratedImage(input: Buffer): Promise<ProcessedArtwork> {
  const normalized = await sharp(input)
    .rotate()
    .flatten({ background: "#ffffff" })
    .resize(MAX_EDGE, MAX_EDGE, { fit: "inside", withoutEnlargement: false })
    .png()
    .toBuffer();

  const frontColor = await sharp(normalized)
    .extend({
      top: 24,
      bottom: 24,
      left: 24,
      right: 24,
      background: "#ffffff",
    })
    .png()
    .toBuffer();

  const backColor = await sharp(frontColor).flop().png().toBuffer();
  const frontOutline = await outlineFromColor(frontColor);
  const backOutline = await sharp(frontOutline).flop().png().toBuffer();
  const meta = await sharp(frontColor).metadata();
  return {
    frontColor,
    backColor,
    frontOutline,
    backOutline,
    width: meta.width ?? MAX_EDGE,
    height: meta.height ?? MAX_EDGE,
  };
}

export async function outlineFromColor(png: Buffer): Promise<Buffer> {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const out = Buffer.alloc(width * height * 4, 255);

  const idx = (x: number, y: number) => (y * width + x) * 4;
  const subject = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return false;
    const i = idx(x, y);
    return !isNearWhite(data[i], data[i + 1], data[i + 2]);
  };
  const dark = (x: number, y: number) => {
    const i = idx(x, y);
    return data[i] < 70 && data[i + 1] < 70 && data[i + 2] < 70;
  };
  const colorDelta = (x1: number, y1: number, x2: number, y2: number) => {
    const a = idx(x1, y1);
    const b = idx(x2, y2);
    return Math.abs(data[a] - data[b]) + Math.abs(data[a + 1] - data[b + 1]) + Math.abs(data[a + 2] - data[b + 2]);
  };

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = idx(x, y);
      let edge = false;
      if (subject(x, y)) {
        if (!subject(x - 1, y) || !subject(x + 1, y) || !subject(x, y - 1) || !subject(x, y + 1)) {
          edge = true;
        } else if (dark(x, y)) {
          edge = true;
        } else if (
          colorDelta(x, y, Math.min(width - 1, x + 1), y) > 80 ||
          colorDelta(x, y, x, Math.min(height - 1, y + 1)) > 80
        ) {
          edge = true;
        }
      }
      if (edge) {
        out[i] = 42;
        out[i + 1] = 36;
        out[i + 2] = 28;
        out[i + 3] = 255;
      }
    }
  }

  return sharp(out, { raw: { width, height, channels: 4 } }).png().toBuffer();
}

export async function inspectImage(bytes: Buffer): Promise<
  | { ok: true; mimeType: "image/jpeg" | "image/png" | "image/webp"; width: number; height: number }
  | { ok: false; reason: string }
> {
  try {
    const image = sharp(bytes, { failOn: "error" });
    const meta = await image.metadata();
    const format = meta.format;
    if (format !== "jpeg" && format !== "png" && format !== "webp") {
      return { ok: false, reason: "unsupported_image" };
    }
    const width = meta.width ?? 0;
    const height = meta.height ?? 0;
    if (width < 256 || height < 256) return { ok: false, reason: "image_too_small" };
    if (width * height > 40_000_000) return { ok: false, reason: "image_too_large" };
    const mimeType = format === "jpeg" ? "image/jpeg" : format === "png" ? "image/png" : "image/webp";
    return { ok: true, mimeType, width, height };
  } catch {
    return { ok: false, reason: "invalid_image" };
  }
}

export async function sanitizeUpload(bytes: Buffer): Promise<{ bytes: Buffer; dataUri: string }> {
  const cleaned = await sharp(bytes)
    .rotate()
    .resize(1536, 1536, { fit: "inside", withoutEnlargement: true })
    .png()
    .toBuffer();
  return {
    bytes: cleaned,
    dataUri: `data:image/png;base64,${cleaned.toString("base64")}`,
  };
}
