import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  COMBO_WINDOW_MS,
  FILLS,
  LABEL_MAX,
  SHAPE_IDS,
  SHAPES,
  STICKER_IDS,
  clampLabel,
  comboFromGap,
  darken,
  defaultDesign,
  hexToRgb,
  isMakerPath,
  lighten,
  makerPath,
  mixHex,
  rarityFromRoll,
  rgbToHex,
  rollBlindBox,
  stepSpring,
  toggleSticker,
} from "./squishy-maker-model.ts";

describe("squishy maker model", () => {
  it("ships 6–8 named silhouettes", () => {
    assert.equal(SHAPES.length, SHAPE_IDS.length);
    assert.ok(SHAPES.length >= 6 && SHAPES.length <= 8);
    assert.deepEqual(
      SHAPES.map((item) => item.id).sort(),
      [...SHAPE_IDS].sort(),
    );
  });

  it("includes pastel solids and gradients", () => {
    assert.ok(FILLS.some((item) => item.kind === "solid"));
    assert.ok(FILLS.some((item) => item.kind === "gradient"));
    assert.equal(hexToRgb("#ff0000").join(","), "255,0,0");
    assert.equal(rgbToHex(255, 255, 255), "#ffffff");
    assert.equal(mixHex("#000000", "#ffffff", 0.5), "#808080");
    assert.notEqual(darken("#f4d46a", 0.2), "#f4d46a");
    assert.notEqual(lighten("#f4d46a", 0.2), "#f4d46a");
  });

  it("clamps labels and caps stickers", () => {
    assert.equal(clampLabel("a".repeat(40)).length, LABEL_MAX);
    const one = toggleSticker([], "star");
    assert.deepEqual(one, ["star"]);
    assert.deepEqual(toggleSticker(one, "star"), []);
    let many = STICKER_IDS.slice(0, 4);
    many = toggleSticker(many, "bow");
    assert.equal(many.length, 4);
    assert.ok(many.includes("bow"));
    assert.ok(!many.includes("star"));
  });

  it("maps rarity rolls and builds themed blind-box designs", () => {
    assert.equal(rarityFromRoll(0), "ultra");
    assert.equal(rarityFromRoll(0.079), "ultra");
    assert.equal(rarityFromRoll(0.08), "cute");
    assert.equal(rarityFromRoll(0.39), "cute");
    assert.equal(rarityFromRoll(0.4), "common");
    assert.equal(rarityFromRoll(1), "common");

    const ultra = rollBlindBox(() => 0.01);
    assert.equal(ultra.rarity, "ultra");
    assert.equal(ultra.design.pattern, "sparkles");
    assert.ok(ultra.design.stickers.includes("crown"));

    let i = 0;
    const seq = [0.2, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7];
    const cute = rollBlindBox(() => seq[i++ % seq.length]);
    assert.equal(cute.rarity, "cute");
    assert.notEqual(cute.design.pattern, "none");
  });

  it("springs toward the target and counts rapid-tap combos", () => {
    let spring = { value: 1, velocity: 0 };
    for (let i = 0; i < 120; i++) spring = stepSpring(spring, 0, 1 / 60);
    assert.ok(Math.abs(spring.value) < 0.05, `settled at ${spring.value}`);

    assert.equal(comboFromGap(0, COMBO_WINDOW_MS - 1, 3), 4);
    assert.equal(comboFromGap(0, COMBO_WINDOW_MS + 1, 3), 1);
  });

  it("exposes maker paths used for routing and nav", () => {
    assert.equal(makerPath("en"), "/squishy-maker/");
    assert.equal(makerPath("ko"), "/ko/squishy-maker/");
    assert.equal(isMakerPath("/squishy-maker/"), true);
    assert.equal(isMakerPath("/paper-squishy-simulator/"), true);
    assert.equal(isMakerPath("/ko/paper-squishy-simulator/"), true);
    assert.equal(isMakerPath("/templates/food/"), false);
    assert.equal(defaultDesign().shape, "butter");
  });
});
