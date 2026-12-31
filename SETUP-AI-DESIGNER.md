# AI Designer setup

This checklist is for Preview first. Production AI generation and AI credit checkout stay off until Nik sets the flags.

Do not change `WAFFO_MODE`, `PUBLIC_PAYMENTS_ENABLED`, the $3.99 bundle product, or existing Waffo checkout links to test this feature.

## What Nik needs to create

In the same Waffo store as the $3.99 All-in-One Bundle, create two one-time products. Sandbox / test first.

| Product name | Price | Env var |
| --- | --- | --- |
| `Paper Squishy AI Credits - 5 Generations` | $1.99 USD | `WAFFO_PRODUCT_ID_AI_CREDITS_5` |
| `Paper Squishy AI Credits - 15 Generations` | $4.99 USD | `WAFFO_PRODUCT_ID_AI_CREDITS_15` |

Also create a dedicated Upstash Redis database for this site. Do not reuse the Seedance Redis.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `PUBLIC_AI_DESIGNER_ENABLED` | Build-time flag. Default off. Turns on AI purchase buttons when payments are also enabled. |
| `AI_DESIGNER_GENERATION_ENABLED` | Server flag for generation. Default off. |
| `AI_DESIGNER_PURCHASE_ENABLED` | Optional extra purchase flag. Purchase also requires `PUBLIC_PAYMENTS_ENABLED`. |
| `APIMART_API_KEY` | APIMart key. Server only. |
| `APIMART_API_BASE` | Optional. Default `https://api.apimart.ai/v1`. |
| `APIMART_IMAGE_MODEL` | Default `z-image-turbo`. Text-to-image at 1K. Photo uploads are described, then generated. |
| `APIMART_VISION_MODEL` | Optional. Used to reject photos of real people. |
| `AI_IMAGE_EST_COST_USD` | Optional. Default `0.01`. |
| `AI_TRIAL_DAILY_BUDGET_USD` | Default `2`. |
| `AI_DAILY_BUDGET_USD` | Default `10`. |
| `AI_UPSTASH_REDIS_REST_URL` | Dedicated AI Redis REST URL. |
| `AI_UPSTASH_REDIS_REST_TOKEN` | Dedicated AI Redis REST token. |
| `WAFFO_PRODUCT_ID_AI_CREDITS_5` | Test or live product id for the $1.99 pack. |
| `WAFFO_PRODUCT_ID_AI_CREDITS_15` | Test or live product id for the $4.99 pack. |
| `WAFFO_PRODUCT_NAME_AI_CREDITS_5` | Optional exact product name override. |
| `WAFFO_PRODUCT_NAME_AI_CREDITS_15` | Optional exact product name override. |

Existing payment variables stay as they are: `WAFFO_MODE`, `PUBLIC_PAYMENTS_ENABLED`, `WAFFO_PRODUCT_ID_ALL_IN_ONE_BUNDLE`, webhook keys, Blob, and download secrets.

## Default image model

`z-image-turbo` is the default. APIMart documents `size` `1:1` and `resolution` `1K` (1024×1024), one image per request, and no `n` parameter. Gold price is about **$0.01 per image** (**$0.0139** list). If Vercel still sets `APIMART_IMAGE_MODEL=seedream-5-0-flash`, change that value to `z-image-turbo` or remove it so the code default applies.

## Manual test plan (maps to v2 section 8)

1. English and Korean nav show AI Designer / AI 도안 만들기 and Pricing / 가격. The old Bundle pill is gone.
2. `/ai-paper-squishy/` and `/ko/ai-paper-squishy/` show the designer hero and input card. Seedance wording appears only in the small footer link.
3. `/pricing/` and `/ko/pricing/` show Free, $3.99 bundle, $1.99, and $4.99 Best value. Bundle checkout still posts `pack=all-in-one-bundle`.
4. Open several free template pages, download the PDF, and confirm the AI CTA under the download box.
5. In a fresh browser, generate once and download the PDF. Generate again with 0 credits and confirm the redirect to `/pricing/` or `/ko/pricing/`.
6. After Nik creates sandbox products and enables the flags on Preview, buy the $1.99 pack and confirm 5 credits, then 4 after one generation. Buy the $4.99 pack and confirm +15.
7. Replay the same paid webhook and confirm credits are granted once. Pending or canceled orders grant nothing.
8. Force a provider failure and confirm the credit or free try returns.
9. Print the PDF at 100% and measure the 50 mm bar. Front and back should line up.
10. Clear cookies, restore with the Waffo order id and checkout email, and confirm leftover credits.
11. Submit a blocked phrase and a real-person photo; both are rejected and do not spend a credit.
12. Buy, download, and restore the $3.99 bundle as before.
13. Leave production flags off until Nik reviews this PR. Do not merge without Nik.
