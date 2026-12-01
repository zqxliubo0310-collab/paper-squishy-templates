import type { APIRoute } from "astro";
import { claimByOrderAndEmail, claimByRef } from "../../lib/payment/fulfillment";

export const prerender = false;

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export const GET: APIRoute = async ({ url }) => {
  const ref = url.searchParams.get("ref") ?? "";
  if (!ref.trim()) {
    return json({ status: "unknown" });
  }
  const result = await claimByRef({ ref });
  return json(result);
};

export const POST: APIRoute = async ({ request }) => {
  let orderId = "";
  let email = "";
  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("application/json")) {
      const body = (await request.json()) as Record<string, unknown>;
      orderId = typeof body.orderId === "string" ? body.orderId : "";
      email = typeof body.email === "string" ? body.email : "";
    } else {
      const form = await request.formData();
      orderId = String(form.get("orderId") ?? "");
      email = String(form.get("email") ?? "");
    }
  } catch {
    return json({ status: "unknown" });
  }
  const result = await claimByOrderAndEmail({ orderId, email });
  return json(result);
};
