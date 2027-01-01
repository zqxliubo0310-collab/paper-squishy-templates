import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  packFromCredits,
  packOffer,
  pageLanguage,
  pageTypeFromPath,
  parseTemplatePdf,
  sanitizeGaParams,
} from "./ga4.ts";

describe("GA4 page classification", () => {
  it("maps funnel paths to page types and languages", () => {
    assert.equal(pageTypeFromPath("/"), "home");
    assert.equal(pageTypeFromPath("/ko/"), "home");
    assert.equal(pageTypeFromPath("/templates/food/butter/"), "template");
    assert.equal(pageTypeFromPath("/ko/templates/food/butter/"), "template");
    assert.equal(pageTypeFromPath("/templates/food/"), "category");
    assert.equal(pageTypeFromPath("/pricing/"), "pricing");
    assert.equal(pageTypeFromPath("/ko/pricing/"), "pricing");
    assert.equal(pageTypeFromPath("/ai-paper-squishy/"), "ai");
    assert.equal(pageTypeFromPath("/ai-paper-squishy/thanks/"), "thanks");
    assert.equal(pageTypeFromPath("/all-in-one-bundle/"), "bundle");
    assert.equal(pageTypeFromPath("/ko/all-in-one-bundle/"), "bundle");
    assert.equal(pageLanguage("/ko/pricing/"), "ko");
    assert.equal(pageLanguage("/pricing/"), "en");
  });
});

describe("GA4 download and checkout helpers", () => {
  it("parses template and coloring PDF paths", () => {
    assert.deepEqual(parseTemplatePdf("/downloads/butter/butter-letter.pdf"), {
      slug: "butter",
      paper: "letter",
      version: "two-page",
    });
    assert.deepEqual(parseTemplatePdf("/downloads/butter/butter-coloring-a4.pdf"), {
      slug: "butter",
      paper: "a4",
      version: "coloring",
    });
  });

  it("returns pack value and currency for checkout events", () => {
    assert.equal(packOffer("all-in-one-bundle")?.value, 3.99);
    assert.equal(packOffer("ai-credits-5")?.currency, "USD");
    assert.equal(packFromCredits(15)?.id, "ai-credits-15");
    assert.equal(packOffer("christmas-pack"), null);
  });

  it("drops prompt text and personal fields from event params", () => {
    assert.deepEqual(
      sanitizeGaParams({
        pack_id: "ai-credits-5",
        prompt: "strawberry bunny",
        email: "buyer@example.com",
        duration_ms: 1200,
      }),
      { pack_id: "ai-credits-5", duration_ms: 1200 },
    );
  });
});
