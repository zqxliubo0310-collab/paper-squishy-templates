import type { APIRoute } from "astro";
import { startCheckout } from "../../lib/payment/fulfillment";
import { checkoutPackId, CHRISTMAS_PACK_ID } from "../../lib/payment/products";

export const prerender = false;

async function readPack(request: Request, url: URL): Promise<string> {
  const fromQuery = url.searchParams.get("pack") ?? "";
  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("application/json")) {
      const body = (await request.json()) as Record<string, unknown>;
      if (typeof body.pack === "string" && body.pack.trim()) return body.pack;
    } else {
      const form = await request.formData();
      const value = form.get("pack");
      if (typeof value === "string" && value.trim()) return value;
    }
  } catch {
    // Fall through to the query string or the default pack.
  }
  return fromQuery;
}

export const POST: APIRoute = async ({ request, url }) => {
  const pack = checkoutPackId(await readPack(request, url));
  if (pack === CHRISTMAS_PACK_ID) {
    return new Response(null, {
      status: 303,
      headers: {
        Location: "/christmas-pack/",
        "Cache-Control": "no-store",
      },
    });
  }
  const result = await startCheckout({ pack });
  if (result.ok) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: result.checkoutUrl,
        "Cache-Control": "no-store",
      },
    });
  }
  return new Response(null, {
    status: 303,
    headers: {
      Location: "/all-in-one-bundle/?checkout=error",
      "Cache-Control": "no-store",
    },
  });
};
