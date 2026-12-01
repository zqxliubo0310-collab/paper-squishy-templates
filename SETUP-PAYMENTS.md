# Set up Christmas Complete Pack payments

This is the checklist for taking a $9.99 USD one-time payment through a Waffo hosted product purchase link, then releasing the ZIP only after the server verifies a signed webhook. The thank-you page and the checkout return URL do not unlock the files.

Do not put secrets in the repository. This document does not create a Waffo product, a Blob store, or a Resend account; someone has to do those steps in the dashboards.

## How delivery works

1. The buyer pays on Waffo's hosted checkout (the product Purchase Link).
2. Waffo sends a signed `order.completed` webhook to `/api/waffo/webhook/`.
3. The server verifies the RSA-SHA256 signature, then checks the product id, $9.99 USD list price, currency, and payment status.
4. If that passes, the server emails the buyer a signed, expiring link to `/download/?token=...`.
5. `/download/` and `/api/download/` validate the token again and only then stream the private ZIP.

There is no database. Idempotency and refund revocation use private objects in the same Vercel Blob store as the ZIP (`payment/inbox/...` and `payment/revoked/...`). Download tokens are HMAC-signed and do not need a row in a database.

**An email provider is required** for automatic delivery. This project sends mail through [Resend](https://resend.com). Alternatives would need code changes.

## Environment variables

Copy `.env.example`. The important ones:

| Variable | Purpose |
| --- | --- |
| `PUBLIC_SITE_URL` | Site origin. Used in emailed links and `success_url`. |
| `PUBLIC_CHECKOUT_URL_CHRISTMAS_PACK` | Waffo product purchase link. Leave empty to keep "Coming soon". The build adds `success_url` pointing at `/christmas-pack/thanks/` if it is missing. |
| `WAFFO_WEBHOOK_PUBLIC_KEY` | PEM **public** key from the Waffo dashboard, for the same environment as `WAFFO_MODE`. Official docs call this `WAFFO_WEBHOOK_PUBLIC_KEY`. It is not a shared HMAC secret. |
| `WAFFO_PRODUCT_ID_CHRISTMAS_PACK` | The one-time product id (for example `PROD_...`). |
| `WAFFO_MODE` | `test` or `prod`. Test events are ignored unless this is `test`. Production events are ignored when this is `test`. |
| `WAFFO_STORE_ID` | Optional. If set, events from any other store are ignored. |
| `DOWNLOAD_TOKEN_SECRET` | Random secret for download links. Example: `openssl rand -hex 32`. |
| `DOWNLOAD_LINK_TTL_SECONDS` | Link lifetime. Default `259200` (72 hours). |
| `BLOB_READ_WRITE_TOKEN` | Set automatically when a Vercel Blob store is linked to the project. |
| `BLOB_PACK_PATHNAME` | Private blob path for the ZIP. Default `paid-packs/christmas-complete-pack.zip`. |
| `RESEND_API_KEY` | Resend API key. |
| `RESEND_FROM_EMAIL` | A verified From address, for example `Paper Squishy Templates <packs@your-domain.com>`. |
| `PAID_PACK_PATH` | Optional local ZIP path for development only. Never put this file in `public/` or `dist/`. |

Set Preview and Production values separately in Vercel. Use the Test public key and `WAFFO_MODE=test` on Preview; use the Production public key and `WAFFO_MODE=prod` on Production.

## Steps, in order

### 1. Keep the paid ZIP out of the website

The generated pack lives at `/workspace/paper-squishy-site/paid-pack/christmas-complete-pack.zip` (outside this repo). Do not copy it into `public/` or `dist/`.

### 2. Create a Vercel Blob store and upload the ZIP as private

1. In the Vercel dashboard, open the `paper-squishy-templates` project.
2. Add a Blob store and link it to this project. Vercel will set `BLOB_READ_WRITE_TOKEN`. Do not commit that token.
3. Upload the ZIP as a **private** blob at `paid-packs/christmas-complete-pack.zip` (or change `BLOB_PACK_PATHNAME` to match).

   One way, from a machine that has the Vercel CLI and the token:

   ```bash
   # The exact CLI flags can change; in the dashboard, choose private access.
   vercel blob put /path/to/christmas-complete-pack.zip --pathname paid-packs/christmas-complete-pack.zip
   ```

   If the CLI does not have a `--private` flag in your version, use the dashboard or the `@vercel/blob` `put(..., { access: "private", addRandomSuffix: false })` API. The file must not be world-readable.

4. Confirm the pathname matches `BLOB_PACK_PATHNAME`.

### 3. Create a Resend account and verify a From address

1. Sign up at [Resend](https://resend.com) (this repo does not do that).
2. Verify a sending domain, or use a Resend testing address only for test emails you can receive.
3. Create an API key.
4. Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL` in Vercel (Preview first).

Automatic delivery will not work without these. If they are missing, the webhook returns 503 so Waffo can retry; the pack is not emailed.

### 4. Generate a download signing secret

```bash
openssl rand -hex 32
```

Set `DOWNLOAD_TOKEN_SECRET` in Vercel. Use different secrets for Preview and Production if you like, but never reuse this as the Waffo webhook key.

### 5. Create a Waffo test product (do not publish to production yet)

In the Waffo dashboard, in **Test mode**:

1. Create a **one-time** product.
2. Name it clearly, for example `Christmas Complete Pack`.
3. Price: **9.99 USD**. Tax category: digital goods, unless Waffo support tells you otherwise.
4. Because official `order.completed` webhook examples include `productName` and `productMetadata` but **not** a `productId` field, add product metadata:

   - key: `productId`
   - value: the product's actual id (the `PROD_...` value shown in the dashboard or purchase link)

   The server will also accept `data.productId` or `data.product.id` if Waffo later sends them.
5. Optional: set the product success URL to:

   `https://YOUR-DOMAIN/christmas-pack/thanks/`

   The site also appends `success_url` to the purchase link at build time.
6. Copy the product purchase link, for example:

   `https://pancake.waffo.ai/store/{store-slug}/product/{productId}`

   For test checkouts, the docs also describe `?test=true`.
7. Set `PUBLIC_CHECKOUT_URL_CHRISTMAS_PACK` and `WAFFO_PRODUCT_ID_CHRISTMAS_PACK` in Vercel Preview. Set `WAFFO_MODE=test`.

Do not publish the product to production until Test payments, the webhook, and the emailed download have been checked.

### 6. Copy the webhook public key and register the webhook

1. Open Dashboard → Settings → Webhooks (the API reference also mentions API & Development). Copy the **Test** Webhook Public Key (PEM) into `WAFFO_WEBHOOK_PUBLIC_KEY` for Preview.
2. Add a webhook:

   - Format: **Raw** (this is the only format that carries `X-Waffo-Signature`).
   - Environment: **Test**.
   - URL: `https://YOUR-PREVIEW-OR-SITE-DOMAIN/api/waffo/webhook/`
   - Events: at least `order.completed`. `refund.succeeded` is also useful (it marks that order as revoked).

   This site uses `trailingSlash: "always"`, so include the trailing slash. A POST to the URL without the slash may be redirected and lose the body.
3. Live Mode webhooks are delivered only after the store passes review. While the store is still under review, use Test Mode webhooks against a Preview deployment.

Official docs:

- [Set up webhooks](https://docs.waffo.ai/guides/webhooks)
- [Webhook API reference (signature and payload)](https://docs.waffo.ai/api-reference/webhooks)
- [Sell digital products / purchase links](https://docs.waffo.ai/guides/one-time-payments)
- [Checkout URLs](https://docs.waffo.ai/features/checkout)

### 7. Deploy a Preview (not production) and run a test purchase

1. Push or use an existing Preview deployment that includes this payment code. Set the Preview env vars first.
2. Confirm `PUBLIC_SITE_URL` on Preview is the Preview origin, so emailed links point at that deployment.
3. Open `/christmas-pack/`, click Buy, and pay with a Waffo test card from the [one-time payments guide](https://docs.waffo.ai/guides/one-time-payments).
4. You should land on `/christmas-pack/thanks/`, which tells you to check email and does not start a download.
5. Confirm the webhook log in Waffo shows `200` and the Preview logs show a fulfilled event.
6. Open the emailed link, then download the ZIP.
7. Visiting `/christmas-pack/thanks/` again, or `/download/` without a token, must not release the file.

### 8. Only then, prepare production

1. Upload or confirm the same private ZIP in the production Blob store (or the linked store, if Preview and Production share it).
2. Create or **publish** the one-time product to production only when you are ready to take real money. Set the same `productId` metadata.
3. Set Production env vars: Production webhook public key, `WAFFO_MODE=prod`, production purchase link, production `PUBLIC_SITE_URL`, Resend, and `DOWNLOAD_TOKEN_SECRET`.
4. Register a Production Raw webhook at `https://YOUR-PRODUCTION-DOMAIN/api/waffo/webhook/`.
5. Production webhooks require a store that has passed review.

Do not treat a successful test payment as production being live.

## Local tests

```bash
npm test
npm run build
```

`npm test` covers signature checks, wrong product, wrong amount, duplicate events, and invalid or expired download tokens. It does not call Waffo, Resend, or Blob.

## Things the official docs leave ambiguous

- **No `WAFFO_WEBHOOK_SECRET`.** HTTP webhooks are verified with an RSA public key (`WAFFO_WEBHOOK_PUBLIC_KEY`) over `${t}.${rawBody}`. Allow signatures up to 45 minutes old because retries reuse the original timestamp.
- **`productId` may be missing from `order.completed`.** Documented fields include `productName` and `productMetadata`. Set metadata `productId` to the real product id, or fulfillment will be rejected with `product_id_missing_from_payload`.
- **$9.99 vs tax.** From 2026-09-21, `amount` / `chargedAmount` is what the channel charged, which may include tax. The server accepts the event if `listPrice.subtotal` or `listPrice.total` is 9.99 USD, or, when `listPrice` is absent, if `amount` is 9.99 USD.
- **Purchase link hosts.** Guides mention both `https://pancake.waffo.ai/store/{store-slug}/product/{productId}` and `https://checkout.waffo.ai/your-store/my-product`. Copy the link from the product page in the dashboard.
- **Webhook public key location.** The setup guide points at Settings → Webhooks; the API reference also mentions API & Development. The Test key and the Production key are platform-level and differ from each other.

## What this code does not do

- It does not create Waffo products, Blob stores, or Resend accounts.
- It does not merge or deploy production.
- It does not treat `success_url` or cookies as payment proof.
- Refunds: a verified `refund.succeeded` event marks that order id as revoked, so later downloads fail. Already-downloaded files cannot be taken back. Refund wording on the sales page is still a placeholder for approval.
