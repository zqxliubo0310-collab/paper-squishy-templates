import { foodDesigns } from "./artwork-food.mjs";
import { animalDesigns } from "./artwork-animals.mjs";
import { christmasDesigns, halloweenDesigns } from "./artwork-seasons.mjs";
import { fruitDesigns } from "./artwork-fruit.mjs";
import { cuteDesigns, schoolDesigns } from "./artwork-cute.mjs";

export const newDesigns = {
  ...foodDesigns,
  ...animalDesigns,
  ...christmasDesigns,
  ...halloweenDesigns,
  ...fruitDesigns,
  ...cuteDesigns,
  ...schoolDesigns,
};

export function newPieceSvg(slug, mode, side) {
  const design = newDesigns[slug];
  if (!design) throw new Error(`Unknown new design: ${slug}`);
  return design.draw(mode, side);
}
