/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_SITE_URL?: string;
  readonly PUBLIC_PAYMENTS_ENABLED?: string;
  readonly PUBLIC_AI_DESIGNER_ENABLED?: string;
  readonly PUBLIC_GA_ID?: string;
  readonly NEXT_PUBLIC_GA_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
