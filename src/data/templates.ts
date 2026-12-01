export type Template = {
  slug: string;
  name: string;
  short: string;
  accent: string;
};

export const templates: Template[] = [
  {
    slug: "christmas-tree",
    name: "Christmas Tree",
    short: "A little pine tree with a gold star and round baubles.",
    accent: "#1f5a46",
  },
  {
    slug: "gingerbread-cookie",
    name: "Gingerbread Cookie",
    short: "A friendly gingerbread cookie with icing squiggles and buttons.",
    accent: "#a65b2b",
  },
  {
    slug: "snowman",
    name: "Snowman",
    short: "A chubby two-ball snowman in a green beanie and red scarf.",
    accent: "#2a6b8c",
  },
  {
    slug: "candy-cane",
    name: "Candy Cane",
    short: "A thick candy cane with red stripes and a tiny bow.",
    accent: "#b33a2b",
  },
  {
    slug: "christmas-butter",
    name: "Christmas Butter",
    short: "A holiday butter stick in a mint wrapper, ready to tape and stuff.",
    accent: "#3d7a62",
  },
];

export function getTemplate(slug: string): Template | undefined {
  return templates.find((item) => item.slug === slug);
}

export function relatedTemplates(slug: string, limit = 4): Template[] {
  return templates.filter((item) => item.slug !== slug).slice(0, limit);
}

export const templatePath = (slug: string) =>
  `/templates/christmas/${slug}/`;
