import { getTemplate, templateArt, templatePath, type Template } from "./templates";
import type { SiteLang } from "../lib/i18n";

export const SEEDANCE_MODEL = "seedance-2.6";
export const SEEDANCE_HOME = "https://seedance-26-video-gpdc.vercel.app/";
export const SEEDANCE_GENERATOR = "https://seedance-26-video-gpdc.vercel.app/#generator";
export const SEEDANCE_PROMPTS = "https://seedance-26-video-gpdc.vercel.app/seedance-2-6-prompts/";

export type SeedancePrompt = {
  slug: string;
  kind: "photo" | "template" | "concept";
  title: string;
  titleKo: string;
  blurb: string;
  blurbKo: string;
  prompt: string;
};

/**
 * Example prompts for Seedance 2.6. The paper-squishy drawings on this site
 * are original printables, not Seedance output. These prompts are the
 * workflow: photograph a finished squishy (or the printable), then generate
 * a clip on Seedance 2.6.
 */
export const seedancePrompts: SeedancePrompt[] = [
  {
    slug: "butter",
    kind: "photo",
    title: "Classic Butter ASMR squeeze",
    titleKo: "버터 스퀴시 ASMR 누르기",
    blurb: "Photograph the finished butter squishy, send it as @Image1, and ask for a 4K squeeze with native paper crinkle.",
    blurbKo: "완성한 버터 스퀴시를 찍어 @Image1로 넣고, 종이 바스락 소리가 나는 4K 누르기 영상을 요청합니다.",
    prompt: `A warm wooden desk by a window, late-morning light, quiet room.

The finished handmade paper squishy from @Image1: a classic butter stick in a bright yellow wrapper, same printed face, same taped edges, same puffy stuffed shape in every frame. It stays a paper craft, not real butter.

[0-3s] Close-up. Two fingers press the center of the butter. The paper dimples, the clear tape crinkles, then it slowly springs back. Camera: static close-up.
[3-6s] A second, slower squeeze along the long edge. The wrapper stays readable and the outline stays a butter stick. Camera: slight push in.
[6-8s] The hand leaves the frame. The squishy rests, still puffy, catching window light. Camera: static.

Sound: native paper crinkle, a soft stuffing rustle, one quiet desk tap, no music.

Photoreal 4K ASMR, shallow depth of field, warm indoor light.

No text overlay, no watermark, no extra fingers, no melting, the squishy stays paper.`,
  },
  {
    slug: "strawberry-milk",
    kind: "photo",
    title: "Strawberry Milk carton squeeze",
    titleKo: "딸기우유 팩 스퀴시 누르기",
    blurb: "Use a photo of the finished pink carton so the strawberry print and kawaii face stay locked while it is squeezed.",
    blurbKo: "완성한 분홍 우유팩 사진을 쓰면, 딸기 그림과 웃는 얼굴이 유지된 채 눌리는 영상을 만들 수 있습니다.",
    prompt: `A pale kitchen counter, soft daylight, a folded paper towel at the edge of frame.

The finished paper squishy from @Image1: a pink convenience-store strawberry milk carton with a strawberry print and a kawaii face, same colors and taped seams throughout. It is stuffed paper, not a real drink carton.

[0-4s] Medium close-up. A hand lifts the carton, turns it a quarter so the strawberry faces camera, then sets it down. Camera: static tripod.
[4-8s] The thumb presses the front panel. The paper caves in with a soft crinkle, the printed face squashes, then the stuffing pushes it back out. Camera: close-up on the face.
[8-10s] The carton sits still, slightly rumpled, still clearly the same paper squishy. Camera: slow push in.

Sound: paper crinkle, a light tap on the counter, quiet room tone, no music, no pouring liquid.

Photoreal 4K ASMR, natural window light, real paper texture.

No text overlay, no watermark, no straw appearing, no liquid, the carton stays paper.`,
  },
  {
    slug: "toast-bread",
    kind: "template",
    title: "Toast template to squeeze clip",
    titleKo: "식빵 도안에서 누르기 영상",
    blurb: "Start from a photo of the printable toast template if the squishy is not made yet. Ask Seedance 2.6 to keep the drawing and add paper-craft motion.",
    blurbKo: "아직 만들지 않았다면 식빵 인쇄 도안 사진을 넣고, 그림은 유지한 채 종이 공예처럼 움직이게 요청하세요.",
    prompt: `A craft table with scissors out of focus in the background, warm indoor light.

The kawaii toast bread paper squishy design from @Image1, same caramel crust, jam, butter pat, and blushing smile. Treat @Image1 as the printable template reference: keep that drawing, then show it as a finished taped-and-stuffed paper squishy, not as real bread.

[0-3s] The toast sits flat on the table, matching the template art. Camera: static overhead.
[3-7s] A hand presses the middle of the toast. The paper dimples around the jam, the crust edge crinkles, then it slowly puffs back. Camera: close-up, slight handheld drift.
[7-10s] The hand lifts away. The toast holds its shape, still a paper craft. Camera: static.

Sound: dry paper crinkle, a soft stuffing rustle, no crunch of real toast, no music.

Photoreal 4K, craft-table lighting, shallow depth of field.

No text overlay, no watermark, no bite taken, no melting butter, the toast stays paper.`,
  },
  {
    slug: "potato-chips",
    kind: "photo",
    title: "Potato Chips bag crinkle",
    titleKo: "과자 봉지 스퀴시 바스락",
    blurb: "A chips-bag paper squishy is the loudest of the five. Prompt for extra crinkle audio and keep the printed seals from turning into a real snack pack.",
    blurbKo: "과자 봉지 스퀴시는 다섯 종 중 소리가 가장 커요. 바스락 소리를 살리고, 인쇄된 봉지가 진짜 과자 봉지로 바뀌지 않게 적어 두었습니다.",
    prompt: `A school desk, afternoon light, a closed notebook beside the squishy.

The finished paper squishy from @Image1: a potato chips bag with crimped seals, two printed chips, and a kawaii face, same gold wrapper and taped rectangle in every frame. It is stuffed paper, not a real snack bag, and no real chips spill out.

[0-3s] Close-up on the crimped top seal. Fingers pinch and release it so the paper crackles. Camera: static close-up.
[3-7s] The palm presses the middle of the bag. The printed chips squash with the paper, then the stuffing slowly refills the shape. Camera: slight push in.
[7-10s] The bag is set down, still a paper squishy, face toward camera. Camera: static.

Sound: loud native paper crinkle, short crackles on each pinch, quiet classroom room tone, no music, no eating sounds.

Photoreal 4K ASMR, real paper and tape texture.

No text overlay, no watermark, no real chips, no tearing open, the bag stays paper.`,
  },
  {
    slug: "boba-tea",
    kind: "concept",
    title: "Custom kawaii boba concept",
    titleKo: "커스텀 버블티 콘셉트",
    blurb: "Use the boba template as a style lock, then ask for a new kawaii paper-squishy concept in the same taped-paper craft, with a squeeze and native audio.",
    blurbKo: "버블티 도안을 스타일 기준으로 두고, 같은 테이프 종이 공예로 새 카와이 스퀴시 콘셉트와 누르기 장면을 요청합니다.",
    prompt: `A sunny cafe table, condensation-free, no real drink in frame.

The boba milk tea paper squishy from @Image1, same cup taper, wide straw, pearls, and kawaii face, used as the style reference. Keep that taped-paper craft look, then invent one new matching kawaii paper squishy beside it: a tiny pudding cup with the same blushing face style, also made of printed paper and clear tape.

[0-4s] Both paper squishies sit side by side. The camera shows they are handmade paper, not plastic cups. Camera: slow orbit a quarter turn.
[4-8s] A hand squeezes the boba cup from @Image1. The paper caves, the straw stays attached, then it springs back. Camera: close-up.
[8-12s] The hand squeezes the new pudding-cup squishy once, then both rest. Camera: static hero frame.

Sound: paper crinkle, a light tape tick, quiet cafe room tone, no sipping, no ice, no music.

Photoreal 4K, warm daylight, real paper texture.

No text overlay, no watermark, no real liquid, no extra characters, both toys stay paper.`,
  },
];

export const featuredSeedancePrompt = seedancePrompts[0];

export function seedancePromptBySlug(slug: string): SeedancePrompt | undefined {
  return seedancePrompts.find((item) => item.slug === slug);
}

export function seedanceTemplate(slug: string): Template {
  const item = getTemplate(slug);
  if (!item) throw new Error(`Missing food template for Seedance prompt: ${slug}`);
  return item;
}

export function seedancePreviewSrc(slug: string): string {
  return templateArt(slug, "color");
}

export function seedanceTemplateHref(slug: string, lang: SiteLang): string {
  const path = templatePath(slug);
  return lang === "ko" ? `/ko${path}` : path;
}

export function seedanceKindLabel(kind: SeedancePrompt["kind"], lang: SiteLang): string {
  if (lang === "ko") {
    if (kind === "photo") return "완성 스퀴시 사진 → 영상";
    if (kind === "template") return "인쇄 도안 사진 → 영상";
    return "도안 참고 · 새 콘셉트";
  }
  if (kind === "photo") return "Finished squishy photo → clip";
  if (kind === "template") return "Printable template photo → clip";
  return "Template reference · new concept";
}
