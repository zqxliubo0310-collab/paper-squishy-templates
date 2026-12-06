export type Template = {
  slug: string;
  name: string;
  nameKo: string;
  short: string;
  accent: string;
};

export const templates: Template[] = [
  {
    slug: "christmas-tree",
    name: "Christmas Tree",
    nameKo: "크리스마스 트리",
    short: "A little pine tree with a gold star and round baubles.",
    accent: "#1f5a46",
  },
  {
    slug: "gingerbread-cookie",
    name: "Gingerbread Cookie",
    nameKo: "진저브레드 쿠키",
    short: "A friendly gingerbread cookie with icing squiggles and buttons.",
    accent: "#a65b2b",
  },
  {
    slug: "snowman",
    name: "Snowman",
    nameKo: "눈사람",
    short: "A chubby two-ball snowman in a green beanie and red scarf.",
    accent: "#2a6b8c",
  },
  {
    slug: "candy-cane",
    name: "Candy Cane",
    nameKo: "캔디케인",
    short: "A thick candy cane with red stripes and a tiny bow.",
    accent: "#b33a2b",
  },
  {
    slug: "christmas-butter",
    name: "Christmas Butter",
    nameKo: "크리스마스 버터",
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
