import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";

const site =
  process.env.PUBLIC_SITE_URL || "https://papersquishytemplates.com";

export default defineConfig({
  site,
  trailingSlash: "always",
  compressHTML: true,
  output: "static",
  adapter: vercel({
    includeFiles: ["./.generated/paper-squishy-120-all-in-one-bundle.zip"],
    maxDuration: 60,
  }),
  // Vercel invokes the function as localhost and forwards the public host.
  // Astro only rebuilds the request URL from that host when it is listed here.
  // Keep checkOrigin on: same-site form POSTs must match one of these hosts.
  security: {
    checkOrigin: true,
    allowedDomains: [
      { protocol: "https", hostname: "papersquishytemplates.com" },
      { protocol: "https", hostname: "www.papersquishytemplates.com" },
      { protocol: "https", hostname: "**.vercel.app" },
    ],
  },
});
