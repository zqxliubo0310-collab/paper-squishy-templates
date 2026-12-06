export type Template = {
  slug: string;
  name: string;
  nameKo: string;
  short: string;
  shortKo: string;
  accent: string;
};

export const templates: Template[] = [
  {
    slug: "christmas-tree",
    name: "Christmas Tree",
    nameKo: "크리스마스 트리",
    short: "A little pine tree with a gold star and round baubles.",
    shortKo: "금색 별과 둥근 장식이 달린 작은 소나무예요.",
    accent: "#1f5a46",
  },
  {
    slug: "gingerbread-cookie",
    name: "Gingerbread Cookie",
    nameKo: "진저브레드 쿠키",
    short: "A friendly gingerbread cookie with icing squiggles and buttons.",
    shortKo: "아이싱과 단추가 있는 귀여운 진저브레드 쿠키예요.",
    accent: "#a65b2b",
  },
  {
    slug: "snowman",
    name: "Snowman",
    nameKo: "눈사람",
    short: "A chubby two-ball snowman in a green beanie and red scarf.",
    shortKo: "초록 비니와 빨간 목도리를 한, 통통한 눈사람이에요.",
    accent: "#2a6b8c",
  },
  {
    slug: "candy-cane",
    name: "Candy Cane",
    nameKo: "캔디케인",
    short: "A thick candy cane with red stripes and a tiny bow.",
    shortKo: "빨간 줄무늬와 작은 리본이 달린 두툼한 캔디케인이에요.",
    accent: "#b33a2b",
  },
  {
    slug: "christmas-butter",
    name: "Christmas Butter",
    nameKo: "크리스마스 버터",
    short: "A holiday butter stick in a mint wrapper, ready to tape and stuff.",
    shortKo: "민트색 포장에 싸인 크리스마스 버터예요.",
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
