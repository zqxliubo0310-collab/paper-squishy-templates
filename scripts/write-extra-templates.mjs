import { writeFileSync } from "node:fs";
import { extraCatalog } from "./catalog-extra.mjs";
import { newDesigns } from "./artwork-new.mjs";

const missing = extraCatalog.filter(([slug]) => !newDesigns[slug]).map(([slug]) => slug);
const extra = Object.keys(newDesigns).filter((slug) => !extraCatalog.some(([s]) => s === slug));
if (missing.length || extra.length || extraCatalog.length !== 110) {
  console.error({ missing, extra, count: extraCatalog.length });
  process.exit(1);
}

const counts = {};
for (const row of extraCatalog) counts[row[1]] = (counts[row[1]] || 0) + 1;
console.log(counts);

const body = extraCatalog.map((row) => {
  const [slug, category, name, nameKo, short, shortKo, accent, difficulty, difficultyKo, tip, tipKo] = row;
  const design = newDesigns[slug];
  const wide = design.width > design.height;
  const sizeA4 = wide ? [8.4, 4.2] : [6.6, 10.2];
  const sizeLetter = wide ? [8.6, 4.3] : [6.8, 10.5];
  return `  {
    slug: ${JSON.stringify(slug)},
    category: ${JSON.stringify(category)},
    sizeA4: [${sizeA4[0]}, ${sizeA4[1]}],
    sizeLetter: [${sizeLetter[0]}, ${sizeLetter[1]}],
    difficulty: ${JSON.stringify(difficulty)},
    difficultyKo: ${JSON.stringify(difficultyKo)},
    tip: ${JSON.stringify(tip)},
    tipKo: ${JSON.stringify(tipKo)},
    name: ${JSON.stringify(name)},
    nameKo: ${JSON.stringify(nameKo)},
    short: ${JSON.stringify(short)},
    shortKo: ${JSON.stringify(shortKo)},
    accent: ${JSON.stringify(accent)},
  }`;
}).join(",\n");

writeFileSync(
  new URL("../src/data/templates-extra.ts", import.meta.url),
  `/** The 110 templates added after the original food and Christmas ten. */\nexport const extraTemplates = [\n${body},\n];\n`,
);
console.log("wrote src/data/templates-extra.ts");
