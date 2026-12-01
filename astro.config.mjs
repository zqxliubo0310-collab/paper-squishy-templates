import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";

const site =
  process.env.PUBLIC_SITE_URL || "https://paper-squishy-templates.vercel.app";

export default defineConfig({
  site,
  trailingSlash: "always",
  compressHTML: true,
  output: "static",
  adapter: vercel(),
});
