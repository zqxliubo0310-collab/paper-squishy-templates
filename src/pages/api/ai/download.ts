import type { APIRoute } from "astro";
import { loadAiConfig } from "../../../lib/ai/config";
import { readAiFile } from "../../../lib/ai/files";
import { defaultAiStore } from "../../../lib/ai/store";
import { readWalletId } from "../../../lib/ai/wallet";

export const prerender = false;

export const GET: APIRoute = async ({ request, url }) => {
  const config = loadAiConfig();
  const store = defaultAiStore(config);
  const walletId = readWalletId(request, config);
  const jobId = (url.searchParams.get("job") ?? "").trim();
  const paper = url.searchParams.get("paper") === "letter" ? "letter" : "a4";
  if (!walletId || !jobId) {
    return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  const job = await store.getJob(jobId);
  if (!job || job.walletId !== walletId || job.status !== "succeeded" || job.expiresAt < Date.now()) {
    return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  const bytes = await readAiFile(config, jobId, `${paper}.pdf`);
  if (!bytes) {
    return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  return new Response(bytes, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="custom-paper-squishy-${jobId.slice(-8)}-${paper}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
};
