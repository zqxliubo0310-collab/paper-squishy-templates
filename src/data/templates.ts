import { extraTemplates } from "./templates-extra";

export type TemplateCategory = {
  slug: string;
  name: string;
  nameKo: string;
  keyword: string;
  keywordKo: string;
  blurb: string;
  blurbKo: string;
};

export const templateCategories: TemplateCategory[] = [
  { slug: "food", name: "Food", nameKo: "음식", keyword: "food paper squishy templates", keywordKo: "음식 종이 스퀴시 도안", blurb: "Butter, milk cartons, bakery treats, and other kawaii snacks.", blurbKo: "버터, 우유팩, 빵, 간식처럼 귀여운 음식 도안이에요." },
  { slug: "animal", name: "Animals", nameKo: "동물", keyword: "animal paper squishy templates", keywordKo: "동물 종이 스퀴시 도안", blurb: "Cats, pandas, bunnies, and other round animal faces.", blurbKo: "고양이, 판다, 토끼처럼 동글동글한 동물 얼굴이에요." },
  { slug: "christmas", name: "Christmas", nameKo: "크리스마스", keyword: "christmas paper squishy templates", keywordKo: "크리스마스 종이 스퀴시 도안", blurb: "Trees, Santa, stockings, and other holiday shapes.", blurbKo: "트리, 산타, 양말처럼 연말에 만들기 좋은 모양이에요." },
  { slug: "halloween", name: "Halloween", nameKo: "할로윈", keyword: "halloween paper squishy templates", keywordKo: "할로윈 종이 스퀴시 도안", blurb: "Pumpkins, ghosts, bats, and other friendly spooky shapes.", blurbKo: "호박, 유령, 박쥐처럼 무섭기보다 귀여운 할로윈 모양이에요." },
  { slug: "fruit", name: "Fruit", nameKo: "과일", keyword: "fruit paper squishy templates", keywordKo: "과일 종이 스퀴시 도안", blurb: "Strawberries, watermelon, citrus, and other juicy shapes.", blurbKo: "딸기, 수박, 감귤처럼 상큼한 과일 모양이에요." },
  { slug: "cute", name: "Cute", nameKo: "귀여운", keyword: "cute paper squishy templates", keywordKo: "귀여운 종이 스퀴시 도안", blurb: "Clouds, stars, hearts, and other kawaii charms.", blurbKo: "구름, 별, 하트처럼 작고 귀여운 모양이에요." },
  { slug: "school", name: "School", nameKo: "학용품", keyword: "school paper squishy templates", keywordKo: "학용품 종이 스퀴시 도안", blurb: "Pencils, notebooks, backpacks, and classroom supplies.", blurbKo: "연필, 공책, 가방처럼 교실에서 쓰는 물건이에요." },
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

const originalTemplates: Template[] = [
  {
    slug: "butter",
    category: "food",
    sizeA4: [7.8, 3.6],
    sizeLetter: [8.0, 3.7],
    difficulty: "Easiest",
    difficultyKo: "가장 쉬움",
    tip: "A rounded rectangle, so there's nothing to steer around and it's the best first squishy for small hands. It's also noticeably smaller and flatter than the other four, which means it needs very little stuffing. Overfill it and the long edges bow out and peel.",
    tipKo: "모서리만 둥근 직사각형이라 피해 갈 곡선이 없어서, 작은 손이 처음 만들기에 가장 좋아요. 나머지 넷보다 확실히 작고 납작해서 충전재도 조금만 필요합니다. 너무 넣으면 긴 가장자리가 볼록해지며 테이프가 벌어져요.",
    name: "Classic Butter",
    nameKo: "버터 종이 스퀴시",
    short: "A classic butter stick in a bright yellow wrapper, ready to tape and stuff.",
    shortKo: "밝은 노란 포장에 싸인 기본 버터예요. 테이프를 붙이고 채우면 바로 완성됩니다.",
    accent: "#d4a017",
  },
  {
    slug: "strawberry-milk",
    category: "food",
    sizeA4: [6.8, 10.4],
    sizeLetter: [7.0, 10.8],
    difficulty: "Easy",
    difficultyKo: "쉬움",
    tip: "The carton is a slightly tapered rectangle, so the long sides are almost straight. Cut those first, then round the four corners. Leave the stuffing gap on the bottom edge, which is the widest and easiest to tape shut.",
    tipKo: "위가 살짝 좁은 직사각형이라 긴 옆면은 거의 곧아요. 옆면을 먼저 오리고 네 모서리를 둥글게 다듬으면 됩니다. 충전 틈은 가장 넓고 막기 쉬운 아래쪽에 남겨 주세요.",
    name: "Strawberry Milk",
    nameKo: "딸기우유 종이 스퀴시",
    short: "A pink convenience-store milk carton with a strawberry and a kawaii face.",
    shortKo: "딸기와 웃는 얼굴이 있는 분홍 편의점 우유팩이에요.",
    accent: "#d46a86",
  },
  {
    slug: "toast-bread",
    category: "food",
    sizeA4: [5.6, 7.2],
    sizeLetter: [5.8, 7.4],
    difficulty: "Easy",
    difficultyKo: "쉬움",
    tip: "Almost everything here is a round curve, so it's kinder than it looks. On the coloring page, leave the jam and butter shapes empty until the end so the markers don't wander into the crust.",
    tipKo: "거의 전부 둥근 곡선이라 보기보다 쉽습니다. 색칠용에서는 잼과 버터 자리를 마지막에 칠해야 빵 테두리로 색이 번지지 않아요.",
    name: "Kawaii Toast Bread",
    nameKo: "식빵 종이 스퀴시",
    short: "A caramel-crust toast slice with jam, butter, and a blushing smile.",
    shortKo: "캐러멜색 빵 테두리에 잼과 버터, 볼터치 웃는 얼굴이 있는 식빵이에요.",
    accent: "#b56a32",
  },
  {
    slug: "potato-chips",
    category: "food",
    sizeA4: [6.5, 10.5],
    sizeLetter: [6.7, 10.8],
    difficulty: "Easy",
    difficultyKo: "쉬움",
    tip: "A standard rectangle, which makes this a handy piece for a squishy book or mini-mart play set. The zigzag seals are printed inside the outline, so you still cut a clean rectangle and don't have to follow every tooth.",
    tipKo: "기본 직사각형이라 스퀴시북이나 편의점 놀이에 넣기 좋아요. 지그재그 밀봉선은 윤곽 안쪽에 그려져 있어서, 톱니를 따라가지 않고 깨끗한 직사각형으로 오리시면 됩니다.",
    name: "Potato Chips Bag",
    nameKo: "과자 봉지 종이 스퀴시",
    short: "A snack bag with crimped seals, two chips, and a kawaii face.",
    shortKo: "밀봉 주름과 과자 두 개, 웃는 얼굴이 있는 과자 봉지예요.",
    accent: "#c4923a",
  },
  {
    slug: "boba-tea",
    category: "food",
    sizeA4: [5.4, 11.0],
    sizeLetter: [5.5, 11.3],
    difficulty: "Easy to medium",
    difficultyKo: "쉬움~보통",
    tip: "The cup is a simple taper, but the straw is narrow. Cut the cup first, then the straw, and tape the straw with short strips. On the coloring page the pearls, tea, and straw are empty outlines, so kids can pick every color.",
    tipKo: "컵은 단순한 사다리꼴이지만 빨대는 가늘어요. 컵을 먼저 오리고 빨대를 나중에 오린 뒤, 빨대는 짧은 테이프로 붙이세요. 색칠용에서는 펄과 밀크티, 빨대가 빈 윤곽이라 아이가 색을 직접 고를 수 있어요.",
    name: "Boba Milk Tea",
    nameKo: "버블티 종이 스퀴시",
    short: "A milk tea cup with a wide straw, boba pearls, and a kawaii face.",
    shortKo: "넓은 빨대와 버블, 웃는 얼굴이 있는 밀크티 컵이에요.",
    accent: "#a65b2b",
  },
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

export const templates: Template[] = [...originalTemplates, ...extraTemplates];

export function getTemplate(slug: string): Template | undefined {
  return templates.find((item) => item.slug === slug);
}

export function getCategory(slug: string): TemplateCategory | undefined {
  return templateCategories.find((item) => item.slug === slug);
}

/**
 * The site leads with the classic butter. That's an editorial choice, and
 * the difficulty data backs the claim we actually make about it: a rounded
 * rectangle is the easiest cut of the five, so it's the sensible first make.
 * We have no download or sales numbers to call it the most popular, and the
 * copy doesn't.
 */
export const FEATURED_SLUG = "butter";

export const featuredTemplate = (): Template => getTemplate(FEATURED_SLUG)!;

/** Featured first, everything else in its original order. */
export function orderFeaturedFirst(items: Template[]): Template[] {
  return [
    ...items.filter((item) => item.slug === FEATURED_SLUG),
    ...items.filter((item) => item.slug !== FEATURED_SLUG),
  ];
}

export const otherTemplates = (): Template[] =>
  templatesInCategory("food").filter((item) => item.slug !== FEATURED_SLUG);

export function relatedTemplates(slug: string, limit = 4, pool: Template[] = templates): Template[] {
  const current = getTemplate(slug);
  const sameCategory = pool.filter(
    (item) => item.slug !== slug && item.category === current?.category,
  );
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit);
  const extras = pool.filter(
    (item) => item.slug !== slug && item.category !== current?.category,
  );
  return [...sameCategory, ...extras].slice(0, limit);
}

export function templatesInCategory(category: string): Template[] {
  return templates.filter((item) => item.category === category);
}

/** Food butter sticks shown on the /templates/butter/ collection hub. */
export const BUTTER_COLLECTION_SLUGS = [
  "butter",
  "strawberry-butter",
  "matcha-butter",
  "chocolate-butter",
  "blueberry-butter",
  "gold-butter",
  "honey-butter",
  "lavender-butter",
  "peach-butter",
  "garlic-herb-butter",
] as const;

/** New butter variants added after the original 120-template catalog. */
export const BUTTER_COLLECTION_NEW_SLUGS = [
  "blueberry-butter",
  "gold-butter",
  "honey-butter",
  "lavender-butter",
  "peach-butter",
  "garlic-herb-butter",
] as const;

export const BUTTER_COLLECTION_PATH = "/templates/butter/";

export function isButterCollectionSlug(slug: string): boolean {
  return (BUTTER_COLLECTION_SLUGS as readonly string[]).includes(slug);
}

export function butterCollectionTemplates(): Template[] {
  return BUTTER_COLLECTION_SLUGS.map((slug) => getTemplate(slug)!).filter(Boolean);
}

export function relatedButterTemplates(slug: string): Template[] {
  return butterCollectionTemplates().filter((item) => item.slug !== slug);
}

/** Korean template pages that were already live before the 120-template expansion. */
export const KOREAN_TEMPLATE_SLUGS = [
  "butter",
  "strawberry-milk",
  "toast-bread",
  "potato-chips",
  "boba-tea",
  "strawberry-butter",
  "dumpling",
  "christmas-tree",
  "gingerbread-cookie",
  "snowman",
  "candy-cane",
  "christmas-butter",
] as const;

export const KOREAN_CATEGORY_SLUGS = ["food", "christmas"] as const;

export function hasKoreanTemplatePage(slug: string): boolean {
  return (KOREAN_TEMPLATE_SLUGS as readonly string[]).includes(slug);
}

export function koreanTemplates(): Template[] {
  return templates.filter((item) => hasKoreanTemplatePage(item.slug));
}

export function koreanTemplatesInCategory(category: string): Template[] {
  return koreanTemplates().filter((item) => item.category === category);
}

export const templatePath = (slug: string) => {
  const category = getTemplate(slug)?.category ?? "food";
  return `/templates/${category}/${slug}/`;
};

export const categoryPath = (category: string) => `/templates/${category}/`;

const WIDE_ART = new Set([
  "butter", "christmas-butter", "strawberry-butter", "chocolate-butter", "matcha-butter",
  "blueberry-butter", "gold-butter", "honey-butter", "lavender-butter", "peach-butter", "garlic-herb-butter",
  "eraser", "ruler", "school-bus",
]);
const MID_ART = new Set([
  "toast-bread", "croissant", "corgi", "capybara", "axolotl", "bat", "rainbow-cloud",
  "butterfly", "dreamy-cloud",
]);

export const templateArtSize = (slug: string): [number, number] => {
  if (WIDE_ART.has(slug)) return slug === "ruler" ? [480, 220] : [480, 300];
  if (slug === "toast-bread" || MID_ART.has(slug)) return [420, 400];
  if (slug === "boba-tea") return [360, 510];
  return [360, 500];
};

export const coloringPdf = (slug: string, paper: Paper) =>
  `/downloads/${slug}/${slug}-coloring-${paper}.pdf`;

export const POPULAR_SLUGS = [
  "butter", "strawberry-milk", "boba-tea", "panda", "cat", "bunny",
  "watermelon", "christmas-tree", "pumpkin", "rainbow-cloud",
] as const;

export const SIMULATOR_SLUGS = [
  "butter", "strawberry-butter", "strawberry-milk", "boba-tea", "toast-bread",
  "cat", "panda", "bunny", "watermelon", "christmas-tree", "pumpkin",
  "rainbow-cloud", "penguin", "donut", "ghost", "frog",
] as const;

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
