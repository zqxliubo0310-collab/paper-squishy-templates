/** Pure Squishy Maker data + helpers (no DOM). Safe for unit tests. */

export const SHAPE_IDS = [
  "butter",
  "boba",
  "milk",
  "toast",
  "catbun",
  "heart",
  "star",
  "cloud",
] as const;
export type ShapeId = (typeof SHAPE_IDS)[number];

export const SHAPES: { id: ShapeId; name: string; nameKo: string }[] = [
  { id: "butter", name: "Butter Stick", nameKo: "버터 스틱" },
  { id: "boba", name: "Boba Cup", nameKo: "버블티" },
  { id: "milk", name: "Milk Carton", nameKo: "우유팩" },
  { id: "toast", name: "Toast", nameKo: "토스트" },
  { id: "catbun", name: "Cat Bun", nameKo: "고양이 빵" },
  { id: "heart", name: "Heart", nameKo: "하트" },
  { id: "star", name: "Star", nameKo: "별" },
  { id: "cloud", name: "Cloud", nameKo: "구름" },
];

export const FILL_IDS = [
  "butter",
  "peach",
  "strawberry",
  "mint",
  "lavender",
  "sky",
  "cream",
  "cocoa",
  "sunset",
  "cotton",
  "matcha",
  "blueberry",
] as const;
export type FillId = (typeof FILL_IDS)[number];

export type FillDef = {
  id: FillId;
  name: string;
  nameKo: string;
  kind: "solid" | "gradient";
  colors: [string, string];
};

export const FILLS: FillDef[] = [
  { id: "butter", name: "Butter", nameKo: "버터", kind: "solid", colors: ["#f4d46a", "#f4d46a"] },
  { id: "peach", name: "Peach", nameKo: "복숭아", kind: "solid", colors: ["#f5b89a", "#f5b89a"] },
  { id: "strawberry", name: "Strawberry", nameKo: "딸기", kind: "solid", colors: ["#f4a5b8", "#f4a5b8"] },
  { id: "mint", name: "Mint", nameKo: "민트", kind: "solid", colors: ["#a8e0c8", "#a8e0c8"] },
  { id: "lavender", name: "Lavender", nameKo: "라벤더", kind: "solid", colors: ["#c9b8e8", "#c9b8e8"] },
  { id: "sky", name: "Sky", nameKo: "하늘", kind: "solid", colors: ["#a8d4f0", "#a8d4f0"] },
  { id: "cream", name: "Cream", nameKo: "크림", kind: "solid", colors: ["#f7e7c6", "#f7e7c6"] },
  { id: "cocoa", name: "Cocoa", nameKo: "코코아", kind: "solid", colors: ["#d4a574", "#d4a574"] },
  { id: "sunset", name: "Sunset", nameKo: "노을", kind: "gradient", colors: ["#f8b195", "#f67280"] },
  { id: "cotton", name: "Cotton", nameKo: "솜사탕", kind: "gradient", colors: ["#fbc2eb", "#a6c1ee"] },
  { id: "matcha", name: "Matcha", nameKo: "말차", kind: "gradient", colors: ["#d4e09b", "#7faf6a"] },
  { id: "blueberry", name: "Blueberry", nameKo: "블루베리", kind: "gradient", colors: ["#89c4f4", "#6a89cc"] },
];

export const PATTERN_IDS = ["none", "polka", "gingham", "stripes", "sparkles"] as const;
export type PatternId = (typeof PATTERN_IDS)[number];

export const PATTERNS: { id: PatternId; name: string; nameKo: string }[] = [
  { id: "none", name: "Solid", nameKo: "단색" },
  { id: "polka", name: "Polka", nameKo: "도트" },
  { id: "gingham", name: "Gingham", nameKo: "체크" },
  { id: "stripes", name: "Stripes", nameKo: "줄무늬" },
  { id: "sparkles", name: "Sparkles", nameKo: "반짝이" },
];

export const EYE_IDS = ["round", "sparkle", "wink", "sleepy", "star"] as const;
export type EyeId = (typeof EYE_IDS)[number];

export const EYES: { id: EyeId; name: string; nameKo: string }[] = [
  { id: "round", name: "Round", nameKo: "동글" },
  { id: "sparkle", name: "Sparkle", nameKo: "반짝" },
  { id: "wink", name: "Wink", nameKo: "윙크" },
  { id: "sleepy", name: "Sleepy", nameKo: "졸림" },
  { id: "star", name: "Star", nameKo: "별눈" },
];

export const MOUTH_IDS = ["smile", "open", "cat", "tiny", "surprised"] as const;
export type MouthId = (typeof MOUTH_IDS)[number];

export const MOUTHS: { id: MouthId; name: string; nameKo: string }[] = [
  { id: "smile", name: "Smile", nameKo: "미소" },
  { id: "open", name: "Happy", nameKo: "활짝" },
  { id: "cat", name: "Cat", nameKo: "고양이" },
  { id: "tiny", name: "Tiny", nameKo: "작은 입" },
  { id: "surprised", name: "Oh!", nameKo: "깜짝" },
];

export const STICKER_IDS = ["star", "heart", "pearl", "berry", "crown", "bow"] as const;
export type StickerId = (typeof STICKER_IDS)[number];

export const STICKERS: { id: StickerId; name: string; nameKo: string }[] = [
  { id: "star", name: "Star", nameKo: "별" },
  { id: "heart", name: "Heart", nameKo: "하트" },
  { id: "pearl", name: "Boba", nameKo: "펄" },
  { id: "berry", name: "Berry", nameKo: "딸기" },
  { id: "crown", name: "Crown", nameKo: "왕관" },
  { id: "bow", name: "Bow", nameKo: "리본" },
];

export const RARITIES = ["common", "cute", "ultra"] as const;
export type Rarity = (typeof RARITIES)[number];

export const RARITY_LABELS: Record<Rarity, { en: string; ko: string }> = {
  common: { en: "Common", ko: "보통" },
  cute: { en: "Cute", ko: "귀여움" },
  ultra: { en: "Ultra Rare", ko: "초레어" },
};

export const LABEL_MAX = 12;
export const COMBO_WINDOW_MS = 420;
export const SQUISHY_MAKER_PATH = "/squishy-maker/";
export const SQUISHY_MAKER_PATH_KO = "/ko/squishy-maker/";
export const LEGACY_SIMULATOR_PATH = "/paper-squishy-simulator/";
export const LEGACY_SIMULATOR_PATH_KO = "/ko/paper-squishy-simulator/";

export type Design = {
  shape: ShapeId;
  fill: FillId;
  pattern: PatternId;
  eyes: EyeId;
  mouth: MouthId;
  blush: boolean;
  stickers: StickerId[];
  label: string;
};

export const defaultDesign = (): Design => ({
  shape: "butter",
  fill: "butter",
  pattern: "none",
  eyes: "round",
  mouth: "smile",
  blush: true,
  stickers: [],
  label: "",
});

export function clampLabel(value: string): string {
  return Array.from(value).slice(0, LABEL_MAX).join("").replace(/\s+/g, " ");
}

export function toggleSticker(stickers: StickerId[], id: StickerId): StickerId[] {
  if (stickers.includes(id)) return stickers.filter((item) => item !== id);
  if (stickers.length >= 4) return [...stickers.slice(1), id];
  return [...stickers, id];
}

export function fillById(id: FillId): FillDef {
  return FILLS.find((item) => item.id === id) ?? FILLS[0];
}

export function hexToRgb(hex: string): [number, number, number] {
  const raw = hex.replace("#", "");
  const full = raw.length === 3
    ? raw.split("").map((ch) => ch + ch).join("")
    : raw;
  const n = Number.parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${[clamp(r), clamp(g), clamp(b)].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
}

export function mixHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  return rgbToHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

export function darken(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  const t = 1 - amount;
  return rgbToHex(r * t, g * t, b * t);
}

export function lighten(hex: string, amount: number): string {
  return mixHex(hex, "#ffffff", amount);
}

export type Spring = { value: number; velocity: number };

export function stepSpring(
  spring: Spring,
  target: number,
  dt: number,
  opts: { stiffness?: number; damping?: number } = {},
): Spring {
  const stiffness = opts.stiffness ?? 220;
  const damping = opts.damping ?? 16;
  const accel = -stiffness * (spring.value - target) - damping * spring.velocity;
  const velocity = spring.velocity + accel * dt;
  const value = spring.value + velocity * dt;
  return { value, velocity };
}

/** Map a 0–1 roll onto rarity. Ultra ~8%, Cute ~32%, Common the rest. */
export function rarityFromRoll(t: number): Rarity {
  const x = Math.min(1, Math.max(0, t));
  if (x < 0.08) return "ultra";
  if (x < 0.4) return "cute";
  return "common";
}

function pick<T>(list: readonly T[], random: () => number): T {
  return list[Math.floor(random() * list.length) % list.length];
}

export function rollBlindBox(random: () => number = Math.random): { design: Design; rarity: Rarity } {
  const rarity = rarityFromRoll(random());
  const design = defaultDesign();
  design.shape = pick(SHAPE_IDS, random);
  design.eyes = pick(EYE_IDS, random);
  design.mouth = pick(MOUTH_IDS, random);
  design.blush = random() > 0.25;
  design.label = "";

  if (rarity === "ultra") {
    design.fill = pick(["sunset", "cotton", "blueberry", "matcha"] as const, random);
    design.pattern = "sparkles";
    design.eyes = pick(["sparkle", "star"] as const, random);
    design.mouth = pick(["open", "smile"] as const, random);
    design.blush = true;
    design.stickers = ["crown", pick(["star", "heart", "bow"] as const, random)];
  } else if (rarity === "cute") {
    design.fill = pick(FILL_IDS, random);
    design.pattern = pick(["polka", "gingham", "stripes", "sparkles"] as const, random);
    design.stickers = [pick(STICKER_IDS, random), pick(STICKER_IDS, random)].filter(
      (id, i, all) => all.indexOf(id) === i,
    );
  } else {
    design.fill = pick(FILL_IDS.slice(0, 8), random);
    design.pattern = random() < 0.2 ? "polka" : "none";
    design.stickers = random() < 0.35 ? [pick(["star", "heart", "pearl"] as const, random)] : [];
  }

  return { design, rarity };
}

export function comboFromGap(previousTime: number, now: number, previousCombo: number): number {
  if (now - previousTime <= COMBO_WINDOW_MS) return previousCombo + 1;
  return 1;
}

export type MakerPathLang = "en" | "ko";

export function makerPath(lang: MakerPathLang): string {
  return lang === "ko" ? SQUISHY_MAKER_PATH_KO : SQUISHY_MAKER_PATH;
}

export function isMakerPath(path: string): boolean {
  return (
    path.includes("/squishy-maker") ||
    path.includes("/paper-squishy-simulator")
  );
}
