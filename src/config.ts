export const siteConfig = {
  name: "Paper Squishy Templates",
  contactEmail: "zqx0310liubo@gmail.com",
  defaultDescription:
    "Free Christmas paper squishy templates to print at home. Color and coloring pages, matching front and back, A4 and US Letter. No sign-up.",
};

export function absoluteUrl(path = "/"): string {
  const base =
    import.meta.env.PUBLIC_SITE_URL ||
    "https://paper-squishy-templates.vercel.app";
  const origin = String(base).replace(/\/+$/, "");
  if (!path || path === "/") return `${origin}/`;
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}
