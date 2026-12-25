# All-in-One 120 Templates Bundle — payment setup

This is the checklist for taking a $3.99 USD one-time payment through a Waffo checkout session created by this site, then releasing the ZIP only after the server verifies the payment. The thank-you page, `successUrl` query parameters, and cookies do not unlock the files.

The live paid product is the All-in-One 120 Templates Bundle. `/api/checkout/` defaults to `pack=all-in-one-bundle`. The seasonal $9.99 Christmas Complete Pack is retired: `/christmas-pack/` no longer sells it. Keep `WAFFO_PRODUCT_ID_CHRISTMAS_PACK` and the Christmas ZIP if earlier buyers still need download recovery.

Do not put secrets in the repository. This document does not create a Waffo product, a Blob store, or change dashboard settings; someone has to do those steps in the dashboards.

**No email provider is required.** Delivery happens on the thank-you page after the server verifies the order. There is no Resend (or other mail) dependency.

## How delivery works

1. The buyer clicks Buy on `/all-in-one-bundle/`. The browser posts to `/api/checkout/` with `pack=all-in-one-bundle`, which creates a unique, unguessable reference (`psp_` + 64 hex characters).
2. The server starts a Waffo checkout session with that reference as `orderMerchantExternalId` and `metadata.downloadRef`, and with `successUrl` set to `/all-in-one-bundle/thanks/?ref=REF`. Official docs say `successUrl` is used as-is and placeholders such as `{SESSION_ID}` are **not** replaced, so a static product Purchase Link cannot carry a unique id. See [Create a Checkout Session](https://docs.waffo.ai/guides/checkout-session).
3. After payment, the buyer returns to the thank-you page. That page **does not** unlock from the `ref` query parameter. It polls `/api/purchase-status/?ref=...` for a short time.
4. The webhook at `/api/waffo/webhook/` is the source of truth. After the signature, product, amount, and mode checks pass, the server writes a paid record in private Blob keyed by the checkout reference and every official identifier present in the payload: the Waffo order id (`ORD_…`), the payment id, the merchant external id (`psp_…` ref), and any cashier confirmation number (for example `A202612011213394533347`).
5. If the buyer lands on the thank-you page before the webhook arrives, the status endpoint looks the order up in the Waffo GraphQL API by `orderMerchantExternalId` ([Orders and payments](https://docs.waffo.ai/api-reference/endpoints/graphql/orders-and-payments)). It only issues a link if the remote order is `completed` or `paid` and the list price is $3.99 USD for the bundle. That paid record is then stored so later polls do not depend on another lookup.
6. Only then does the page show a short-lived signed link to `/download/?token=...`.
7. After payment is verified, the thank-you page shows the recoverable order id the buyer should keep (the official Waffo `ORD_…` id, and the checkout `psp_…` reference). If the buyer closes the tab, they can recover the link on the same page with that order id and the checkout email. The cashier confirmation number (starting with `A20…`) may not work for recover. The form uses a generic error when the id and email do not match.

A custom domain is not required. A `https://…vercel.app` origin is a valid `successUrl` as long as it is absolute HTTPS.

## Environment variables

Set these on the Vercel project (Preview first). Public variables that change the static Buy button must be present at **build** time.

| Variable | Purpose |
| --- | --- |
| `PUBLIC_SITE_URL` | Site origin. Used in `successUrl` and signed download links. Must be absolute `https://` (a `*.vercel.app` URL is fine). |
| `PUBLIC_PAYMENTS_ENABLED` | Set to `true` (or `1` / `yes`) at build time to show the Buy button. Leave empty to keep "Coming soon". |
| `WAFFO_MERCHANT_ID` | Merchant id for signed API requests. Required to create checkout sessions and look up orders. |
| `WAFFO_PRIVATE_KEY` | Merchant private key used to sign API requests. Not the webhook key. Accepted forms: PEM, PEM with literal `\n`, or raw single-line base64 PKCS#8 DER with no BEGIN/END headers (Waffo may generate a `MIIEvQ...` value in that form). |
| `WAFFO_API_BASE` | Optional. Defaults to `https://api.waffo.ai`. |
| `WAFFO_WEBHOOK_PUBLIC_KEY` | Webhook verification **public** key (PEM), not a shared secret. Copy the Test or Production "Webhook Public Key" from the dashboard. Use the key that matches `WAFFO_MODE`. |
| `WAFFO_PRODUCT_ID_ALL_IN_ONE_BUNDLE` | One-time product id for the $3.99 bundle (for example `PROD_...`). Used when creating checkout sessions, and to reject another product if a product id is present on the webhook or GraphQL order. The Waffo dashboard may have no product metadata field; a missing product id is not a reason to reject the order. |
| `WAFFO_PRODUCT_NAME_ALL_IN_ONE_BUNDLE` | Optional. Exact product name used when the payload has no product id. Default: `Paper Squishy 120 Templates All-in-One Bundle`. |
| `WAFFO_PRODUCT_ID_CHRISTMAS_PACK` | Retired $9.99 product id. New checkouts do not use it. Keep it if earlier Christmas pack orders still need webhook or recover matching. |
| `WAFFO_MODE` | `test` or `prod`. Test events are ignored unless this is `test`. Keys are bound to test or prod; do not send `X-Environment` with an API key. |
| `WAFFO_STORE_ID` | Store id. Required for GraphQL order lookup. If also present on a webhook event, events from any other store are ignored. |
| `WAFFO_PRODUCT_NAME_CHRISTMAS_PACK` | Optional. Exact retired Christmas pack name used when an older payload has no product id. Default: `Christmas Paper Squishy Complete Pack`. |
| `DOWNLOAD_TOKEN_SECRET` | Secret used to sign download links. Generate with: `openssl rand -hex 32`. This is not the Waffo webhook key. |
| `DOWNLOAD_LINK_TTL_SECONDS` | How long a download link stays valid, in seconds. Default is 72 hours. |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob store token (usually set automatically when you link a Blob store). |
| `BLOB_PACK_PATHNAME` | Pathname of the private Christmas ZIP, kept for earlier purchases. Default: `paid-packs/christmas-complete-pack.zip`. |
| `BLOB_ALL_IN_ONE_PATHNAME` | Pathname of the private bundle ZIP. Default: `paid-packs/paper-squishy-120-all-in-one-bundle.zip`. |
| `PAID_PACK_PATH` | Optional local path to the Christmas ZIP, only as a fallback when Blob does not have the file yet. Never put this file in `public/` or `dist/`. |
| `ALL_IN_ONE_PACK_PATH` | Optional local path to the bundle ZIP. If Blob is empty, download also tries `.generated/paper-squishy-120-all-in-one-bundle.zip` from `npm run generate:bundle`, then builds the ZIP from the free `public/downloads/` PDFs. |
| `PACK_DOWNLOAD_FILENAME` | Optional filename for the downloaded Christmas ZIP. |
| `ALL_IN_ONE_DOWNLOAD_FILENAME` | Optional filename for the downloaded bundle ZIP. |

Do not set `RESEND_*` or `PUBLIC_CHECKOUT_URL_CHRISTMAS_PACK`. Those were removed because delivery is in-page, and a static purchase link cannot inject a unique `successUrl` reference.

## Setup steps (in order)

Do this on **Preview** with `WAFFO_MODE=test` first. Do not turn on production payments until a Test checkout has produced a download link on the thank-you page.

### 1. Link a private Vercel Blob store and upload the ZIP

1. In the Vercel project, create or link a Blob store. This will set `BLOB_READ_WRITE_TOKEN`.
2. Upload `christmas-complete-pack.zip` as a **private** blob at `paid-packs/christmas-complete-pack.zip` (or the path in `BLOB_PACK_PATHNAME`).
3. The ZIP lives outside git at `../paid-pack/christmas-complete-pack.zip` and must not be copied into `public/` or `dist/`.

### 2. Create the Waffo product (dashboard)

1. Create a one-time product priced at **$9.99 USD**, named exactly `Christmas Paper Squishy Complete Pack`.
2. Do not rely on product metadata: the Waffo dashboard may have no metadata field. The webhook unlocks only if all of these pass:
   - The order's `orderMerchantExternalId` or `metadata.downloadRef` matches a checkout ref this site created for the pack (the pending Blob record from `/api/checkout/`).
   - The list price is $9.99 USD.
   - If a product id is present in the payload, it must be this pack's id. If none is present, `productName` must match exactly `Christmas Paper Squishy Complete Pack`.
3. Keep the product in Test / unpublished until the Preview flow works.
4. Copy the product id (`PROD_...`) and store id (`STO_...`). An older product in the same store (for example a $49.90/mo subscription) must not unlock this pack.

This repo does not create the product or change the Waffo dashboard.

### 3. Add merchant API keys

1. From the Waffo dashboard, copy the **test** Merchant ID and private key. See [Authentication](https://docs.waffo.ai/api-reference/authentication). If Waffo gives a raw base64 PKCS#8 value with no PEM header, paste it as-is; the site will parse it.
2. Set `WAFFO_MERCHANT_ID` and `WAFFO_PRIVATE_KEY` on the Vercel Preview environment.
3. Set `WAFFO_STORE_ID` and `WAFFO_PRODUCT_ID_CHRISTMAS_PACK`.
4. API keys are bound to test or production. Use the test pair while `WAFFO_MODE=test`.

### 4. Register the webhook

1. Endpoint URL must include the trailing slash: `https://<your-preview-host>/api/waffo/webhook/`. The site uses `trailingSlash: "always"`; a redirect would drop the POST body.
2. Copy the **Test** webhook public key into `WAFFO_WEBHOOK_PUBLIC_KEY`. Official verification is RSA-SHA256 over `${t}.${rawBody}` with header `X-Waffo-Signature: t=<ms>,v1=<base64>`. See [Webhooks](https://docs.waffo.ai/api-reference/webhooks).
3. Set `WAFFO_MODE=test`.
4. Live (production) webhooks are available only after store review. Use Test + Preview until then.

### 5. Set the remaining Preview env vars and redeploy

1. Set `PUBLIC_SITE_URL` to the Preview origin, including `https://`.
2. Set `DOWNLOAD_TOKEN_SECRET` (and optionally `DOWNLOAD_LINK_TTL_SECONDS`).
3. Set `PUBLIC_PAYMENTS_ENABLED=true`.
4. Redeploy Preview so the static sales page shows the Buy button (`PUBLIC_*` values are baked in at build time).

Local `http://localhost` may be rejected by Waffo because `successUrl` must be absolute HTTPS.

### 6. Run a Test checkout

1. Open the Preview sales page and click Buy. You should be redirected to Waffo checkout, not to a static purchase link.
2. Complete a Test payment.
3. You should return to `/christmas-pack/thanks/?ref=...`. The page will poll for about 30 seconds.
4. After the webhook (or a qualifying GraphQL lookup) the page shows a Download button. The URL alone must not start a download.
5. Download the ZIP from the signed `/download/` link.
6. Close the tab (or use a private window), open `/christmas-pack/thanks/`, and recover the link with the Waffo `ORD_…` order id shown after payment and the checkout email. A wrong email must not reveal whether the order exists. The cashier `A20…` confirmation number may not work.

Do not publish the product to production until Test payments, the webhook, the in-page link, and recover have been checked.

### 7. Production (later, after store review)

Do this only after a successful Preview test, and not as part of this code change.

1. Repeat Blob, production API keys, and the production webhook public key. Use the production product id and store id.
2. Register `https://<production-host>/api/waffo/webhook/` (trailing slash).
3. Set Production env vars: `WAFFO_MODE=prod`, production `PUBLIC_SITE_URL`, `PUBLIC_PAYMENTS_ENABLED=true`, and a production `DOWNLOAD_TOKEN_SECRET`.
4. Redeploy Production so the Buy button is built with the public flag.
5. Run one real low-risk test if possible, or wait for the first live order and confirm the thank-you page issues a link.

## Docs used

- [Create a Checkout Session](https://docs.waffo.ai/guides/checkout-session) — `successUrl` is used as-is; put your own id in the query string; confirm payment with webhooks. `POST /v1/actions/checkout/create-session` fields include `productId`, `currency`, `successUrl`, `metadata` (returned as `orderMetadata`), and `orderMerchantExternalId` (max 128 characters).
- [Webhooks](https://docs.waffo.ai/api-reference/webhooks) — RSA-SHA256, 45-minute timestamp window because retries reuse the original `t`, idempotency by `eventType` + `eventId`.
- [Orders and payments (GraphQL)](https://docs.waffo.ai/api-reference/endpoints/graphql/orders-and-payments) — `onetimeOrders` can filter by `orderMerchantExternalId` and by `id`.
- [Authentication](https://docs.waffo.ai/api-reference/authentication) — `X-Merchant-Id`, `X-Timestamp`, `X-Signature`; keys bound to test or prod.

## Official-doc ambiguities

- **Redirect after payment.** The checkout-session guide says the customer is redirected to `successUrl`. Other material has described a cashier success screen where the buyer clicks Done, with no automatic redirect. Buyers who do not return can still use Recover my download.
- **`successUrl` placeholders are not replaced.** Do not use a static Purchase Link for delivery. Checkout must be created by this server so the unique `ref` can be placed in `successUrl`.
- **Order status wording.** API order endpoints say `pending` / `completed` / `canceled`. Other pages say `pending` / `paid` / `canceled`. This site accepts both `completed` and `paid`.
- **`productId` on `order.completed` and missing dashboard metadata.** Official examples include `productName` and `productMetadata`, not `productId`. The dashboard may have no product metadata field at all. The webhook does not require `productMetadata.productId`. It requires a checkout ref this site created, a $9.99 USD list price, and then either a matching product id if one is present or an exact `productName` match. Another product in the same store, such as a $49.90/mo subscription, is rejected.
- **Tax vs list price.** From 2026-09-21, `amount` / `chargedAmount` is what the channel charged and may include tax. This site matches `listPrice.subtotal` or `listPrice.total` to $9.99 USD, and only falls back to `amount` when `listPrice` is absent.
- **Checkout session lookup.** Merchant API keys cannot query a `checkoutSession` through GraphQL. Order lookup is by `orderMerchantExternalId` or order `id`.
- **Webhook secret vs public key.** Some informal examples mention `WAFFO_WEBHOOK_SECRET`. Official verification uses the webhook **public** key in `WAFFO_WEBHOOK_PUBLIC_KEY`.
- **Purchase link hosts.** Guides mention both `https://pancake.waffo.ai/…` and `https://checkout.waffo.ai/…`. This site does not send buyers to a pre-copied purchase link; it uses the `checkoutUrl` returned by create-session.
- **GraphQL filter types.** The lookup queries follow the documented `filter: { orderMerchantExternalId: { eq: $ref } }` / `filter: { id: { eq: $id } }` shape, and also try undocumented display-id fields if the schema exposes them. If the live schema rejects a field, the webhook still records paid orders; the thank-you page will keep polling until the webhook arrives (or the buyer uses recover after the record exists).
- **Cashier confirmation number vs Waffo order id.** The Success Page shows an "order confirmation number" such as `A202612011213394533347`. Official webhook and GraphQL examples use the short id `ORD_…` as `data.orderId` / `id`, plus `orderMerchantExternalId` and `paymentId`. Official `WebhookEventData` and GraphQL examples do not name a field for the `A20…` cashier number. Recover accepts all official ids already stored. The webhook (and a successful GraphQL lookup) persist every official-shaped identifier and any value on a known display-id key (`orderNumber`, `confirmationNumber`, and similar). If a future payload or GraphQL row includes the cashier number, recover can use it. If it is only shown in the cashier UI and never sent to the API, that past confirmation number cannot be looked up except by backfilling an alias from another source.

## Tests

`npm test` covers signature checks, wrong product, missing product id with name match or mismatch, unknown checkout refs, an older subscription product, wrong amount, duplicate events, unpaid refs (no unlock), webhook-recorded refs (token issued), GraphQL race fallback, recover match/mismatch, recover with a cashier-style confirmation id, checkout session creation, and invalid or expired download tokens. It does not call Waffo or Blob.

## What this repo does not do

- It does not create Waffo products, change the Waffo dashboard, or create Blob stores.
- It does not buy a domain, merge pull requests, or deploy production.
- It does not send email, and it does not treat `successUrl`, query parameters, or cookies as payment proof.
