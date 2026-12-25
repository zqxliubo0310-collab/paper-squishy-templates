import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";

const site =
  process.env.PUBLIC_SITE_URL || "https://paper-squishy-templates.vercel.app";

export default defineConfig({
  site,
  trailingSlash: "always",
  compressHTML: true,
  output: "static",
  adapter: vercel({
    includeFiles: ["./.generated/paper-squishy-120-all-in-one-bundle.zip"],
    maxDuration: 30,
  }),
  // Trust Vercel forwarded hosts so Preview alias form POSTs pass Astro's
  // same-origin check. Without this, Buy on the branch alias returns 403.
  security: {
    checkOrigin: true,
    allowedDomains: [{ protocol: "https", hostname: "**.vercel.app" }],
  },
});
