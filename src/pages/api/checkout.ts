import type { APIRoute } from "astro";
import { startCheckout } from "../../lib/payment/fulfillment";

export const prerender = false;

export const POST: APIRoute = async () => {
  const result = await startCheckout({});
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
      Location: `/christmas-pack/?checkout=error`,
      "Cache-Control": "no-store",
    },
  });
};
