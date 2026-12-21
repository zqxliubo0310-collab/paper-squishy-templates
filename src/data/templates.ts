/**
 * Categories exist as data, not as pages. Only a category with real templates
 * in it should get a route: an empty "Valentine's" page is thin content and
 * hurts more than it helps. To add an evergreen set later, add its entry here,
 * tag the templates with its slug, and copy the christmas route folder.
 */
export type TemplateCategory = {
  slug: string;
  name: string;
  nameKo: string;
};

export const templateCategories: TemplateCategory[] = [
  { slug: "christmas", name: "Christmas", nameKo: "크리스마스" },
];

export type Template = {
  slug: string;
  category: string;
  /**
   * Finished size of one cut-out piece in cm, width x height, measured from the
   * artwork bounding box in the shipped PDF at 100% (not estimated). A4 and US
   * Letter differ slightly because the art fills a different share of the page.
   */
  sizeA4: [number, number];
  sizeLetter: [number, number];
  /** Cutting difficulty, judged from the outline itself. */
  difficulty: string;
  difficultyKo: string;
  /** The one thing about this shape that trips people up. */
  tip: string;
  tipKo: string;
  name: string;
  nameKo: string;
  short: string;
  shortKo: string;
  accent: string;
};

export const templates: Template[] = [
  {
    slug: "christmas-tree",
    category: "christmas",
    sizeA4: [7.3, 10.3],
    sizeLetter: [7.5, 10.7],
    difficulty: "Medium",
    difficultyKo: "보통",
    tip: "The zigzag branches are the fiddly part. Cut the points one at a time and don't worry about rounding them off a little, since a slightly soft point holds tape better than a sharp one. Leave your stuffing gap along the trunk, which is the straightest edge on the whole tree.",
    tipKo: "지그재그로 꺾이는 가지가 제일 까다로워요. 뾰족한 부분을 하나씩 오리고, 조금 둥글게 다듬어져도 괜찮습니다. 오히려 살짝 뭉툭한 쪽이 테이프가 잘 붙어요. 충전할 틈은 트리에서 가장 곧은 기둥 쪽에 남겨 주세요.",
    name: "Christmas Tree",
    nameKo: "크리스마스 트리",
    short: "A little pine tree with a gold star and round baubles.",
    shortKo: "금색 별과 둥근 장식이 달린 작은 소나무예요.",
    accent: "#1f5a46",
  },
  {
    slug: "gingerbread-cookie",
    category: "christmas",
    sizeA4: [6.5, 10.2],
    sizeLetter: [6.7, 10.5],
    difficulty: "Easy to medium",
    difficultyKo: "쉬움~보통",
    tip: "Almost everything here is a round curve, so it's kinder than it looks. The arms and legs are narrow, though, and stuffing won't wander into them on its own. Push a pinch into each limb with a pencil end before you fill the belly.",
    tipKo: "거의 전부 둥근 곡선이라 보기보다 쉽습니다. 다만 팔과 다리가 좁아서 충전재가 알아서 들어가진 않아요. 배를 채우기 전에 연필 끝으로 팔다리에 조금씩 밀어 넣어 주세요.",
    name: "Gingerbread Cookie",
    nameKo: "진저브레드 쿠키",
    short: "A friendly gingerbread cookie with icing squiggles and buttons.",
    shortKo: "아이싱과 단추가 있는 귀여운 진저브레드 쿠키예요.",
    accent: "#a65b2b",
  },
  {
    slug: "snowman",
    category: "christmas",
    sizeA4: [5.4, 10.1],
    sizeLetter: [5.5, 10.5],
    difficulty: "Easy",
    difficultyKo: "쉬움",
    tip: "Two big circles and a hat, which makes this the friendliest of the tall designs for a first try. Because so much of it is white, the clear tape really earns its keep here. It stops the snow from picking up fingerprints and snack crumbs.",
    tipKo: "큰 동그라미 두 개에 모자라서, 길쭉한 도안 중에서는 처음 만들기에 가장 만만해요. 하얀 부분이 많아서 투명 테이프가 특히 제값을 합니다. 손자국이나 과자 부스러기가 눈 부분에 묻는 걸 막아 줘요.",
    name: "Snowman",
    nameKo: "눈사람",
    short: "A chubby two-ball snowman in a green beanie and red scarf.",
    shortKo: "초록 비니와 빨간 목도리를 한, 통통한 눈사람이에요.",
    accent: "#2a6b8c",
  },
  {
    slug: "candy-cane",
    category: "christmas",
    sizeA4: [6.3, 10.5],
    sizeLetter: [6.5, 10.8],
    difficulty: "Trickiest of the five",
    difficultyKo: "다섯 중 가장 어려움",
    tip: "The inside of the hook is a tight curve and the cane itself is narrow, so this is the one to save until you've made another. Tape the hook with short strips rather than one long one, and stuff the curved end first while you can still reach it.",
    tipKo: "갈고리 안쪽 곡선이 좁고 지팡이 자체도 가늘어서, 다른 도안을 하나 만들어 본 다음에 하는 걸 권해요. 갈고리 부분은 긴 테이프 하나보다 짧은 조각으로 붙이는 게 낫고, 손이 닿을 때 굽은 끝부터 채워 주세요.",
    name: "Candy Cane",
    nameKo: "캔디케인",
    short: "A thick candy cane with red stripes and a tiny bow.",
    shortKo: "빨간 줄무늬와 작은 리본이 달린 두툼한 캔디케인이에요.",
    accent: "#b33a2b",
  },
  {
    slug: "christmas-butter",
    category: "christmas",
    sizeA4: [7.8, 3.6],
    sizeLetter: [8.0, 3.7],
    difficulty: "Easiest",
    difficultyKo: "가장 쉬움",
    tip: "A rounded rectangle, so there's nothing to steer around and it's the best first squishy for small hands. It's also noticeably smaller and flatter than the other four, which means it needs very little stuffing. Overfill it and the long edges bow out and peel.",
    tipKo: "모서리만 둥근 직사각형이라 피해 갈 곡선이 없어서, 작은 손이 처음 만들기에 가장 좋아요. 나머지 넷보다 확실히 작고 납작해서 충전재도 조금만 필요합니다. 너무 넣으면 긴 가장자리가 볼록해지며 테이프가 벌어져요.",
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

/**
 * The site leads with the Christmas butter. That's an editorial choice, and
 * the difficulty data backs the claim we actually make about it: a rounded
 * rectangle is the easiest cut of the five, so it's the sensible first make.
 * We have no download or sales numbers to call it the most popular, and the
 * copy doesn't.
 */
export const FEATURED_SLUG = "christmas-butter";

export const featuredTemplate = (): Template => getTemplate(FEATURED_SLUG)!;

/** Featured first, everything else in its original order. */
export function orderFeaturedFirst(items: Template[]): Template[] {
  return [
    ...items.filter((item) => item.slug === FEATURED_SLUG),
    ...items.filter((item) => item.slug !== FEATURED_SLUG),
  ];
}

export const otherTemplates = (): Template[] =>
  templates.filter((item) => item.slug !== FEATURED_SLUG);

export function relatedTemplates(slug: string, limit = 4): Template[] {
  return templates.filter((item) => item.slug !== slug).slice(0, limit);
}

export function templatesInCategory(category: string): Template[] {
  return templates.filter((item) => item.category === category);
}

export const templatePath = (slug: string) => {
  const category = getTemplate(slug)?.category ?? "christmas";
  return `/templates/${category}/${slug}/`;
};

/**
 * One two-page PDF per paper size: page 1 in color, page 2 to color in.
 * The older single-page files (color/coloring x a4/letter) stay in public/
 * because outside links and the index may still point at them; the pages
 * simply don't list four text links any more.
 */
export type Paper = "a4" | "letter";
export const templatePdf = (slug: string, paper: Paper) =>
  `/downloads/${slug}/${slug}-${paper}.pdf`;
export const legacyTemplatePdf = (slug: string, mode: string, paper: Paper) =>
  `/downloads/${slug}/${slug}-${mode}-${paper}.pdf`;

/** Front artwork straight from scripts/artwork.mjs, so previews can't drift. */
export const templateArt = (
  slug: string,
  mode: "color" | "coloring",
  side: "front" | "back" = "front",
) => `/templates/${slug}/${side}-${mode}.svg`;

export const formatSizeCm = ([w, h]: [number, number]) =>
  `${w.toFixed(1)} × ${h.toFixed(1)} cm`;
export const formatSizeIn = ([w, h]: [number, number]) =>
  `${(w / 2.54).toFixed(1)} × ${(h / 2.54).toFixed(1)} in`;
