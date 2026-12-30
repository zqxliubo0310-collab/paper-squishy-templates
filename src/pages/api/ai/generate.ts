import type { APIRoute } from "astro";
import { loadAiConfig } from "../../../lib/ai/config";
import { generateDesign } from "../../../lib/ai/generate";
import { defaultAiStore } from "../../../lib/ai/store";
import { ensureWallet, readWalletId, walletSetCookie } from "../../../lib/ai/wallet";
import { isKoreanPath } from "../../../lib/i18n";

export const prerender = false;

function json(data: unknown, status: number, cookie?: string) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  };
  if (cookie) headers["Set-Cookie"] = cookie;
  return new Response(JSON.stringify(data), { status, headers });
}

export const POST: APIRoute = async ({ request, url }) => {
  const config = loadAiConfig();
  const store = defaultAiStore(config);
  const ensured = await ensureWallet(store, readWalletId(request, config));
  const cookie = walletSetCookie(config, ensured.wallet.id);
  const lang =
    url.searchParams.get("lang") === "ko" ||
    isKoreanPath(url.pathname) ||
    (request.headers.get("referer") ?? "").includes("/ko/")
      ? "ko"
      : "en";

  let prompt = "";
  let photo: Buffer | undefined;
  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      prompt = String(form.get("prompt") ?? "");
      const file = form.get("photo");
      if (file instanceof File && file.size > 0) {
        photo = Buffer.from(await file.arrayBuffer());
      }
    } else {
      const body = (await request.json()) as Record<string, unknown>;
      prompt = typeof body.prompt === "string" ? body.prompt : "";
    }
  } catch {
    return json({ ok: false, reason: "invalid_request" }, 400, cookie);
  }

  const result = await generateDesign(
    {
      prompt,
      photo,
      lang,
      walletId: ensured.wallet.id,
      ip: request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "unknown",
    },
    { config, store },
  );
  if (!result.ok) {
    return json(result, result.status, cookie);
  }
  return json(result, 200, cookie);
};
