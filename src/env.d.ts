/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_SITE_URL?: string;
  readonly PUBLIC_CHECKOUT_URL_CHRISTMAS_PACK?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
