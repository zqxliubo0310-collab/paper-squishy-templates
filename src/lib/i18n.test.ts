import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  counterpartPath,
  hasKoreanCounterpart,
  indexedPathsEn,
  indexedPathsKo,
} from "./i18n.ts";
import {
  LEGACY_SIMULATOR_PATH,
  LEGACY_SIMULATOR_PATH_KO,
  SQUISHY_MAKER_PATH,
  SQUISHY_MAKER_PATH_KO,
} from "./squishy-maker-model.ts";

describe("squishy maker routes stay bilingual and indexed", () => {
  it("keeps the legacy simulator URL and adds squishy-maker", () => {
    assert.ok(indexedPathsEn.includes(SQUISHY_MAKER_PATH));
    assert.ok(indexedPathsEn.includes(LEGACY_SIMULATOR_PATH));
    assert.ok(indexedPathsKo.includes(SQUISHY_MAKER_PATH_KO));
    assert.ok(indexedPathsKo.includes(LEGACY_SIMULATOR_PATH_KO));
  });

  it("indexes the new Korean food template pages", () => {
    for (const slug of ["strawberry-butter", "dumpling", "potato-chips", "boba-tea"]) {
      assert.ok(indexedPathsKo.includes(`/ko/templates/food/${slug}/`));
      assert.equal(hasKoreanCounterpart(`/templates/food/${slug}/`), true);
    }
  });

  it("pairs English and Korean bundle URLs for hreflang", () => {
    assert.ok(indexedPathsEn.includes("/all-in-one-bundle/"));
    assert.ok(indexedPathsKo.includes("/ko/all-in-one-bundle/"));
    assert.equal(hasKoreanCounterpart("/all-in-one-bundle/"), true);
    assert.equal(counterpartPath("/all-in-one-bundle/", "ko"), "/ko/all-in-one-bundle/");
    assert.equal(counterpartPath("/ko/all-in-one-bundle/", "en"), "/all-in-one-bundle/");
  });

  it("pairs English and Korean maker URLs for hreflang", () => {
    assert.equal(hasKoreanCounterpart(SQUISHY_MAKER_PATH), true);
    assert.equal(hasKoreanCounterpart(LEGACY_SIMULATOR_PATH), true);
    assert.equal(counterpartPath(SQUISHY_MAKER_PATH, "ko"), SQUISHY_MAKER_PATH_KO);
    assert.equal(counterpartPath(SQUISHY_MAKER_PATH_KO, "en"), SQUISHY_MAKER_PATH);
    assert.equal(counterpartPath(LEGACY_SIMULATOR_PATH, "ko"), LEGACY_SIMULATOR_PATH_KO);
  });
});
