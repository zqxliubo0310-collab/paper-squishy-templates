import {
  INK, paint, piece, eyesFace, oval, circ, rect, path, line, label, starPath,
} from "./artwork-kit.mjs";

function butterStick(mode, side, opts) {
  const butter = paint(mode, opts.butter);
  const wrapper = paint(mode, opts.wrapper);
  const band = paint(mode, opts.band);
  const labelFill = paint(mode, "#FFF9F0");
  const faceSvg = eyesFace(240, 128, 1.2, mode, side);
  const motif = side === "front" && opts.motif ? opts.motif(mode) : "";
  const inner = `
    ${rect(28, 54, 424, 192, butter, 5, 36)}
    ${rect(84, 54, 312, 192, wrapper, 5, 0)}
    ${rect(84, 54, 22, 192, band, 3.5, 0)}
    ${rect(374, 54, 22, 192, band, 3.5, 0)}
    ${motif}
    ${rect(156, 168, 168, 48, labelFill, 3.4, 10)}
    ${faceSvg}
  `;
  return piece(480, 300, `${opts.title} paper squishy, ${side}, ${mode}`, mode, side, inner, label(240, 198, opts.word, 16));
}

function milkCarton(mode, side, opts) {
  const carton = paint(mode, opts.carton);
  const cap = paint(mode, opts.cap);
  const band = paint(mode, opts.band);
  const cream = paint(mode, "#FFF8EE");
  const faceSvg = eyesFace(180, 292, 1.12, mode, side);
  const motif = opts.motif ? opts.motif(mode, side) : "";
  const cartonPath = "M 86 42 L 274 42 Q 292 42 294 60 L 318 448 Q 320 468 300 468 L 60 468 Q 40 468 42 448 L 66 60 Q 68 42 86 42 Z";
  const clipId = `${opts.slug}-${mode}-${side}`;
  const inner = `
    <defs><clipPath id="${clipId}"><path d="${cartonPath}"/></clipPath></defs>
    <path d="${cartonPath}" fill="${carton}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <g clip-path="url(#${clipId})">
      <path d="M 78 42 L 282 42 L 276 92 L 84 92 Z" fill="${cap}" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
      <rect x="40" y="92" width="280" height="28" fill="${band}" stroke="${INK}" stroke-width="3.6"/>
    </g>
    <path d="${cartonPath}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    ${motif}
    ${rect(108, 338, 144, 52, cream, 3.4, 12)}
    ${faceSvg}
  `;
  return piece(360, 500, `${opts.title} paper squishy, ${side}, ${mode}`, mode, side, inner, label(180, 372, opts.word, 16));
}

function strawberryMotif(mode) {
  const berry = paint(mode, "#E24B5A");
  const leaf = paint(mode, "#3E9A68");
  return `
    ${path("M 240 78 C 222 70 220 54 240 52 C 260 54 258 70 240 78 Z", berry, 3)}
    ${path("M 228 54 Q 240 40 252 54 Q 240 50 228 54 Z", leaf, 2.4)}
  `;
}

export const foodDesigns = {
  "strawberry-butter": {
    title: "Strawberry Butter", width: 480, height: 300,
    draw: (mode, side) => butterStick(mode, side, {
      title: "Strawberry butter", butter: "#F8D0D8", wrapper: "#F4A0B4", band: "#FFF0F4",
      word: "BERRY", motif: strawberryMotif,
    }),
  },
  "chocolate-butter": {
    title: "Chocolate Butter", width: 480, height: 300,
    draw: (mode, side) => butterStick(mode, side, {
      title: "Chocolate butter", butter: "#E8C9A0", wrapper: "#8B5A3C", band: "#F3E0C8",
      word: "COCOA",
      motif: (m) => `${circ(168, 92, 10, paint(m, "#5A3424"), 3)}${circ(312, 92, 10, paint(m, "#5A3424"), 3)}${circ(168, 214, 10, paint(m, "#5A3424"), 3)}${circ(312, 214, 10, paint(m, "#5A3424"), 3)}`,
    }),
  },
  "matcha-butter": {
    title: "Matcha Butter", width: 480, height: 300,
    draw: (mode, side) => butterStick(mode, side, {
      title: "Matcha butter", butter: "#E4F0C4", wrapper: "#8FBF6A", band: "#F4FBE8",
      word: "MATCHA",
      motif: (m) => `${path("M 168 86 Q 176 70 188 86 Q 176 80 168 86 Z", paint(m, "#2F7A58"), 2.6)}${path("M 292 214 Q 300 198 312 214 Q 300 208 292 214 Z", paint(m, "#2F7A58"), 2.6)}`,
    }),
  },
  "blueberry-butter": {
    title: "Blueberry Butter", width: 480, height: 300,
    draw: (mode, side) => butterStick(mode, side, {
      title: "Blueberry butter", butter: "#D5DCF8", wrapper: "#5B6FBF", band: "#EEF1FF",
      word: "BLUE",
      motif: (m) => `${circ(168, 90, 11, paint(m, "#3D4F9F"), 3)}${circ(186, 96, 8, paint(m, "#4A63C4"), 2.6)}${circ(312, 214, 11, paint(m, "#3D4F9F"), 3)}${circ(294, 208, 8, paint(m, "#4A63C4"), 2.6)}`,
    }),
  },
  "gold-butter": {
    title: "Gold Butter", width: 480, height: 300,
    draw: (mode, side) => butterStick(mode, side, {
      title: "Gold butter", butter: "#F8E7A0", wrapper: "#D4A017", band: "#FFF4C4",
      word: "GOLD",
      motif: (m) => `${path(starPath(168, 90, 12, 5), paint(m, "#FFF4C2"), 2.6)}${path(starPath(312, 214, 12, 5), paint(m, "#FFF4C2"), 2.6)}`,
    }),
  },
  "honey-butter": {
    title: "Honey Butter", width: 480, height: 300,
    draw: (mode, side) => butterStick(mode, side, {
      title: "Honey butter", butter: "#F8D48A", wrapper: "#E09A2B", band: "#FFF1D0",
      word: "HONEY",
      motif: (m) => `${path("M 168 78 L 180 86 L 180 100 L 168 108 L 156 100 L 156 86 Z", paint(m, "#F5C518"), 2.6)}${path("M 312 202 L 324 210 L 324 224 L 312 232 L 300 224 L 300 210 Z", paint(m, "#F5C518"), 2.6)}`,
    }),
  },
  "lavender-butter": {
    title: "Lavender Butter", width: 480, height: 300,
    draw: (mode, side) => butterStick(mode, side, {
      title: "Lavender butter", butter: "#E8D8F4", wrapper: "#B48AD4", band: "#F6EEFC",
      word: "LILAC",
      motif: (m) => `${path("M 168 78 Q 176 92 168 108 Q 160 92 168 78 Z", paint(m, "#7A4EA3"), 2.4)}${circ(168, 86, 4, paint(m, "#D7B6F0"), 2)}${path("M 312 202 Q 320 216 312 232 Q 304 216 312 202 Z", paint(m, "#7A4EA3"), 2.4)}${circ(312, 210, 4, paint(m, "#D7B6F0"), 2)}`,
    }),
  },
  "peach-butter": {
    title: "Peach Butter", width: 480, height: 300,
    draw: (mode, side) => butterStick(mode, side, {
      title: "Peach butter", butter: "#F8D8C4", wrapper: "#F0A07A", band: "#FFF0E8",
      word: "PEACH",
      motif: (m) => `${path("M 168 96 C 154 90 154 74 168 72 C 182 74 182 90 168 96 Z", paint(m, "#F08A62"), 2.8)}${path("M 160 74 Q 168 64 176 74 Q 168 70 160 74 Z", paint(m, "#3E9A68"), 2.2)}${path("M 312 220 C 298 214 298 198 312 196 C 326 198 326 214 312 220 Z", paint(m, "#F08A62"), 2.8)}${path("M 304 198 Q 312 188 320 198 Q 312 194 304 198 Z", paint(m, "#3E9A68"), 2.2)}`,
    }),
  },
  "garlic-herb-butter": {
    title: "Garlic Herb Butter", width: 480, height: 300,
    draw: (mode, side) => butterStick(mode, side, {
      title: "Garlic herb butter", butter: "#F4F0D0", wrapper: "#C5D48A", band: "#F4FBE0",
      word: "HERB",
      motif: (m) => `${path("M 160 96 Q 168 74 176 96 Q 168 88 160 96 Z", paint(m, "#3E9A68"), 2.4)}${path("M 176 100 Q 188 82 192 104 Q 182 94 176 100 Z", paint(m, "#2F7A58"), 2.4)}${path("M 292 220 Q 300 198 308 220 Q 300 212 292 220 Z", paint(m, "#3E9A68"), 2.4)}${path("M 308 224 Q 320 206 324 228 Q 314 218 308 224 Z", paint(m, "#2F7A58"), 2.4)}`,
    }),
  },
  "banana-milk": {
    title: "Banana Milk", width: 360, height: 500,
    draw: (mode, side) => milkCarton(mode, side, {
      slug: "banana-milk", title: "Banana milk", carton: "#F6E27A", cap: "#FFF8D8", band: "#E8B84A", word: "MILK",
      motif: (m) => path("M 132 176 C 118 196 128 236 168 248 C 196 256 214 236 206 214 C 176 214 156 196 162 172 C 150 160 138 164 132 176 Z", paint(m, "#F5C518"), 3.2),
    }),
  },
  "chocolate-milk": {
    title: "Chocolate Milk", width: 360, height: 500,
    draw: (mode, side) => milkCarton(mode, side, {
      slug: "chocolate-milk", title: "Chocolate milk", carton: "#C4895A", cap: "#F3E0C8", band: "#6B3E28", word: "COCOA",
      motif: (m) => `${circ(150, 188, 16, paint(m, "#5A3424"), 3)}${circ(210, 200, 14, paint(m, "#5A3424"), 3)}${circ(180, 168, 12, paint(m, "#7A4A32"), 3)}`,
    }),
  },
  "milk-carton": {
    title: "Milk Carton", width: 360, height: 500,
    draw: (mode, side) => milkCarton(mode, side, {
      slug: "milk-carton", title: "Milk carton", carton: "#F7FBFF", cap: "#D6E8F5", band: "#4A90C8", word: "MILK",
      motif: (m, s) => s === "front" ? circ(180, 196, 28, paint(m, "#E8F4FC"), 3.4) : circ(180, 210, 22, paint(m, "#E8F4FC"), 3.4),
    }),
  },
  cheese: {
    title: "Cheese Wedge", width: 360, height: 500,
    draw: (mode, side) => {
      const cheese = paint(mode, "#F5C518");
      const hole = paint(mode, "#E8A317");
      const inner = `
        ${path("M 48 168 L 312 78 L 312 392 L 48 430 Z", cheese, 5)}
        ${circ(118, 230, 16, hole, 3.2)}
        ${circ(230, 168, 12, hole, 3.2)}
        ${circ(248, 300, 18, hole, 3.2)}
        ${circ(130, 360, 12, hole, 3.2)}
        ${eyesFace(176, 268, 1.05, mode, side)}
      `;
      return piece(360, 500, `Cheese wedge paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  dumpling: {
    title: "Dumpling", width: 360, height: 500,
    draw: (mode, side) => {
      const dough = paint(mode, "#F6E2B8");
      const pleat = paint(mode, "#E8C98A");
      const inner = `
        ${path("M 52 250 C 52 150 108 92 180 92 C 252 92 308 150 308 250 C 308 360 256 438 180 438 C 104 438 52 360 52 250 Z", dough, 5)}
        ${path("M 78 168 C 108 118 148 108 180 128 C 212 108 252 118 282 168 C 240 148 120 148 78 168 Z", pleat, 3.6)}
        ${line("M 108 150 Q 128 118 148 150", 3)}
        ${line("M 148 142 Q 180 108 212 142", 3)}
        ${line("M 212 150 Q 232 118 252 150", 3)}
        ${eyesFace(180, 268, 1.15, mode, side)}
      `;
      return piece(360, 500, `Dumpling paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  donut: {
    title: "Donut", width: 360, height: 500,
    draw: (mode, side) => {
      const dough = paint(mode, "#E8B86A");
      const icing = paint(mode, "#F4A0B4");
      const sprinkleA = paint(mode, "#E24B5A");
      const sprinkleB = paint(mode, "#4A90C8");
      const sprinkleC = paint(mode, "#F5C518");
      const inner = `
        ${circ(180, 250, 148, dough, 5)}
        ${circ(180, 250, 128, icing, 4)}
        ${circ(180, 250, 52, "#fff", 5)}
        ${rect(108, 168, 18, 7, sprinkleA, 2, 3)}
        ${rect(230, 176, 18, 7, sprinkleB, 2, 3)}
        ${rect(118, 330, 18, 7, sprinkleC, 2, 3)}
        ${rect(228, 322, 18, 7, sprinkleA, 2, 3)}
        ${eyesFace(180, 168, 0.95, mode, side)}
      `;
      return piece(360, 500, `Donut paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  cupcake: {
    title: "Cupcake", width: 360, height: 500,
    draw: (mode, side) => {
      const cake = paint(mode, "#E8B86A");
      const frost = paint(mode, "#F4A0B4");
      const liner = paint(mode, "#F7E7C6");
      const cherry = paint(mode, "#E24B5A");
      const inner = `
        ${path("M 78 248 L 102 438 Q 180 468 258 438 L 282 248 Z", liner, 5)}
        ${line("M 118 268 L 128 430", 3)}
        ${line("M 180 268 L 180 448", 3)}
        ${line("M 242 268 L 232 430", 3)}
        ${path("M 70 248 C 70 168 118 128 180 128 C 242 128 290 168 290 248 C 250 228 210 248 180 236 C 150 248 110 228 70 248 Z", frost, 5)}
        ${circ(180, 112, 18, cherry, 3.4)}
        ${eyesFace(180, 188, 1.05, mode, side)}
      `;
      return piece(360, 500, `Cupcake paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "ramen-cup": {
    title: "Ramen Cup", width: 360, height: 500,
    draw: (mode, side) => {
      const cup = paint(mode, "#F4D7B0");
      const lid = paint(mode, "#E24B5A");
      const noodle = paint(mode, "#F6E2B8");
      const inner = `
        ${path("M 70 148 L 290 148 L 262 456 Q 260 474 242 474 L 118 474 Q 100 474 98 456 Z", cup, 5)}
        ${oval(180, 148, 118, 28, lid, 4.5)}
        ${path("M 96 214 Q 180 188 264 214 L 250 300 Q 180 278 110 300 Z", noodle, 3.6)}
        ${line("M 120 230 Q 150 248 180 228 Q 210 248 240 230", 3.2)}
        ${eyesFace(180, 340, 1.08, mode, side)}
      `;
      return piece(360, 500, `Ramen cup paper squishy, ${side}, ${mode}`, mode, side, inner, label(180, 400, "RAMEN", 16));
    },
  },
  "pizza-slice": {
    title: "Pizza Slice", width: 360, height: 500,
    draw: (mode, side) => {
      const crust = paint(mode, "#E0A050");
      const cheese = paint(mode, "#F5C518");
      const sauce = paint(mode, "#D6453D");
      const pep = paint(mode, "#C44536");
      const inner = `
        ${path("M 180 48 L 328 430 Q 180 468 32 430 Z", crust, 5)}
        ${path("M 180 92 L 292 404 Q 180 432 68 404 Z", cheese, 4)}
        ${circ(150, 220, 16, pep, 3)}
        ${circ(214, 268, 14, pep, 3)}
        ${circ(168, 330, 15, pep, 3)}
        ${circ(210, 180, 10, sauce, 2.6)}
        ${eyesFace(180, 250, 1.05, mode, side)}
      `;
      return piece(360, 500, `Pizza slice paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  burger: {
    title: "Burger", width: 360, height: 500,
    draw: (mode, side) => {
      const bun = paint(mode, "#E0A050");
      const lettuce = paint(mode, "#6FBF6A");
      const cheese = paint(mode, "#F5C518");
      const patty = paint(mode, "#8B5A3C");
      const seed = paint(mode, "#F7E7C6");
      const inner = `
        ${path("M 48 188 C 48 88 112 48 180 48 C 248 48 312 88 312 188 Z", bun, 5)}
        ${circ(128, 108, 5, seed, 2)}
        ${circ(180, 88, 5, seed, 2)}
        ${circ(228, 112, 5, seed, 2)}
        ${path("M 40 188 Q 180 228 320 188 L 312 228 Q 180 258 48 228 Z", lettuce, 4)}
        ${rect(52, 228, 256, 28, cheese, 3.6, 6)}
        ${rect(48, 256, 264, 52, patty, 4.2, 16)}
        ${path("M 48 308 L 312 308 C 312 392 256 448 180 448 C 104 448 48 392 48 308 Z", bun, 5)}
        ${eyesFace(180, 148, 1.05, mode, side)}
      `;
      return piece(360, 500, `Burger paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "french-fries": {
    title: "French Fries", width: 360, height: 500,
    draw: (mode, side) => {
      const fry = paint(mode, "#F5C518");
      const box = paint(mode, "#E24B5A");
      const inner = `
        ${rect(108, 48, 28, 220, fry, 3.6, 8)}
        ${rect(148, 36, 28, 232, fry, 3.6, 8)}
        ${rect(188, 52, 28, 216, fry, 3.6, 8)}
        ${rect(228, 44, 28, 224, fry, 3.6, 8)}
        ${path("M 72 228 L 288 228 L 268 456 Q 266 474 248 474 L 112 474 Q 94 474 92 456 Z", box, 5)}
        ${eyesFace(180, 340, 1.1, mode, side)}
      `;
      return piece(360, 500, `French fries paper squishy, ${side}, ${mode}`, mode, side, inner, label(180, 400, "FRIES", 16));
    },
  },
  "ice-cream-cone": {
    title: "Ice Cream Cone", width: 360, height: 500,
    draw: (mode, side) => {
      const scoop = paint(mode, "#F7C6D4");
      const scoop2 = paint(mode, "#F6E2B8");
      const cone = paint(mode, "#E0A050");
      const inner = `
        ${path("M 108 268 L 180 468 L 252 268 Z", cone, 5)}
        ${line("M 128 300 L 232 300", 3)}
        ${line("M 142 348 L 218 348", 3)}
        ${line("M 156 396 L 204 396", 3)}
        ${circ(180, 214, 78, scoop, 5)}
        ${circ(180, 128, 62, scoop2, 5)}
        ${eyesFace(180, 214, 1.05, mode, side)}
      `;
      return piece(360, 500, `Ice cream cone paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "pancake-stack": {
    title: "Pancake Stack", width: 360, height: 500,
    draw: (mode, side) => {
      const cake = paint(mode, "#E8B86A");
      const butter = paint(mode, "#F5C518");
      const syrup = paint(mode, "#C4844A");
      const inner = `
        ${oval(180, 360, 132, 48, cake, 5)}
        ${oval(180, 292, 128, 46, cake, 5)}
        ${oval(180, 224, 124, 44, cake, 5)}
        ${rect(148, 168, 64, 36, butter, 3.4, 8)}
        ${path("M 120 200 Q 180 248 240 200", syrup, 4)}
        ${eyesFace(180, 292, 1.05, mode, side)}
      `;
      return piece(360, 500, `Pancake stack paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  onigiri: {
    title: "Onigiri", width: 360, height: 500,
    draw: (mode, side) => {
      const rice = paint(mode, "#FFFBFF");
      const nori = paint(mode, "#2F4A3A");
      const inner = `
        ${path("M 180 48 L 318 420 Q 180 468 42 420 Z", rice, 5)}
        ${path("M 78 300 L 282 300 L 300 420 Q 180 456 60 420 Z", nori, 4)}
        ${eyesFace(180, 210, 1.12, mode, side)}
      `;
      return piece(360, 500, `Onigiri paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  macaron: {
    title: "Macaron", width: 360, height: 500,
    draw: (mode, side) => {
      const shell = paint(mode, "#C9A0DC");
      const fill = paint(mode, "#FFF4C2");
      const inner = `
        ${oval(180, 188, 128, 78, shell, 5)}
        ${rect(58, 228, 244, 44, fill, 4, 8)}
        ${oval(180, 312, 128, 78, shell, 5)}
        ${eyesFace(180, 188, 1.05, mode, side)}
      `;
      return piece(360, 500, `Macaron paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  croissant: {
    title: "Croissant", width: 420, height: 400,
    draw: (mode, side) => {
      const dough = paint(mode, "#E0A050");
      const inner = `
        ${path("M 78 248 C 48 168 92 78 188 78 C 250 78 292 118 300 168 C 348 148 392 188 372 248 C 392 308 340 348 286 328 C 250 368 168 360 132 318 C 78 328 48 292 78 248 Z", dough, 5)}
        ${path("M 118 230 C 108 168 148 118 210 128 C 248 134 268 168 262 210", "none", 0)}
        ${line("M 128 214 C 122 168 156 128 206 140", 3.6)}
        ${line("M 176 250 C 168 196 204 156 250 176", 3.6)}
        ${line("M 230 268 C 236 220 276 196 312 220", 3.6)}
        ${eyesFace(200, 230, 1.05, mode, side)}
      `;
      return piece(420, 400, `Croissant paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  cookie: {
    title: "Cookie", width: 360, height: 500,
    draw: (mode, side) => {
      const dough = paint(mode, "#D4A06A");
      const chip = paint(mode, "#5A3424");
      const inner = `
        ${circ(180, 250, 148, dough, 5)}
        ${circ(118, 188, 14, chip, 3)}
        ${circ(230, 168, 12, chip, 3)}
        ${circ(248, 268, 15, chip, 3)}
        ${circ(128, 300, 13, chip, 3)}
        ${circ(196, 340, 12, chip, 3)}
        ${eyesFace(180, 248, 1.12, mode, side)}
      `;
      return piece(360, 500, `Cookie paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
};
