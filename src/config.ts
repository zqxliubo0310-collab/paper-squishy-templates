export const siteConfig = {
  name: "Paper Squishy Templates",
  contactEmail: "zqx0310liubo@gmail.com",
  defaultDescription:
    "Free paper squishy templates to print at home. Color and coloring pages, matching front and back, A4 and US Letter. No sign-up.",
};

const DEFAULT_GA_MEASUREMENT_ID = "G-EG3H1M689F";
const GA_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]+$/i;

export function gaMeasurementId(): string {
  const override = String(
    import.meta.env.PUBLIC_GA_ID ||
      import.meta.env.NEXT_PUBLIC_GA_ID ||
      process.env.PUBLIC_GA_ID ||
      process.env.NEXT_PUBLIC_GA_ID ||
      "",
  ).trim();
  if (override && GA_MEASUREMENT_ID_PATTERN.test(override)) return override;
  return DEFAULT_GA_MEASUREMENT_ID;
}

/** Public SEO origin. Canonical, og:url, hreflang, and sitemap URLs always use the custom domain. */
export const CANONICAL_ORIGIN = "https://papersquishytemplates.com";

export function absoluteUrl(path = "/"): string {
  const origin = CANONICAL_ORIGIN;
  if (!path || path === "/") return `${origin}/`;
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}
