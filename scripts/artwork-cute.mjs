import {
  INK, paint, piece, eyesFace, oval, circ, rect, path, line, starPath,
} from "./artwork-kit.mjs";

export const cuteDesigns = {
  "rainbow-cloud": {
    title: "Rainbow Cloud", width: 420, height: 400,
    draw: (mode, side) => {
      const cloud = paint(mode, "#FFFBFF");
      const bands = ["#E24B5A", "#F08A2A", "#F5C518", "#6FBF6A", "#4A90C8"];
      const inner = `
        ${circ(140, 180, 70, cloud, 5)}
        ${circ(230, 150, 86, cloud, 5)}
        ${circ(310, 190, 64, cloud, 5)}
        ${rect(120, 190, 220, 80, cloud, 0, 0)}
        ${path("M 90 250 Q 210 290 340 250", "none", 5)}
        ${bands.map((c, i) => `<path d="M ${110 + i * 4} ${268 + i * 14} Q 210 ${300 + i * 14} ${320 - i * 4} ${268 + i * 14}" fill="none" stroke="${paint(mode, c)}" stroke-width="10" stroke-linecap="round"/>`).join("")}
        ${eyesFace(220, 190, 1.05, mode, side)}
      `;
      return piece(420, 400, `Rainbow cloud paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "star-pillow": {
    title: "Star Pillow", width: 360, height: 500,
    draw: (mode, side) => {
      const star = paint(mode, "#F5C518");
      const inner = `
        <path d="${starPath(180, 250, 156, 68)}" fill="${star}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        ${eyesFace(180, 250, 1.1, mode, side)}
      `;
      return piece(360, 500, `Star pillow paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "smiling-sun": {
    title: "Smiling Sun", width: 360, height: 500,
    draw: (mode, side) => {
      const sun = paint(mode, "#F5C518");
      const rays = Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        const x1 = 180 + Math.cos(a) * 118;
        const y1 = 250 + Math.sin(a) * 118;
        const x2 = 180 + Math.cos(a) * 156;
        const y2 = 250 + Math.sin(a) * 156;
        return line(`M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`, 8, paint(mode, "#E8B84A"));
      }).join("");
      const inner = `
        ${rays}
        ${circ(180, 250, 108, sun, 5)}
        ${eyesFace(180, 250, 1.12, mode, side)}
      `;
      return piece(360, 500, `Smiling sun paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "crescent-moon": {
    title: "Crescent Moon", width: 360, height: 500,
    draw: (mode, side) => {
      const moon = paint(mode, "#F6E27A");
      const inner = `
        ${path("M 230 78 C 120 90 70 200 110 320 C 140 410 230 448 290 400 C 210 400 150 330 150 250 C 150 160 200 100 230 78 Z", moon, 5)}
        ${eyesFace(168, 250, 1.0, mode, side)}
      `;
      return piece(360, 500, `Crescent moon paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "heart-candy": {
    title: "Heart Candy", width: 360, height: 500,
    draw: (mode, side) => {
      const heart = paint(mode, "#E24B7A");
      const inner = `
        ${path("M 180 430 C 60 330 40 210 110 150 C 150 116 180 150 180 180 C 180 150 210 116 250 150 C 320 210 300 330 180 430 Z", heart, 5)}
        ${eyesFace(180, 240, 1.1, mode, side)}
      `;
      return piece(360, 500, `Heart candy paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "sakura-blossom": {
    title: "Sakura Blossom", width: 360, height: 500,
    draw: (mode, side) => {
      const petal = paint(mode, "#F7C6D4");
      const center = paint(mode, "#F5C518");
      const petals = [0, 72, 144, 216, 288].map((deg) =>
        `<ellipse cx="180" cy="168" rx="48" ry="78" transform="rotate(${deg} 180 250)" fill="${petal}" stroke="${INK}" stroke-width="4.2"/>`
      ).join("");
      const inner = `
        ${petals}
        ${circ(180, 250, 36, center, 4)}
        ${eyesFace(180, 250, 0.85, mode, side)}
      `;
      return piece(360, 500, `Sakura blossom paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "kawaii-mushroom": {
    title: "Kawaii Mushroom", width: 360, height: 500,
    draw: (mode, side) => {
      const cap = paint(mode, "#E24B5A");
      const stem = paint(mode, "#FFF4E4");
      const dot = paint(mode, "#FFFBFF");
      const inner = `
        ${path("M 48 230 C 48 108 108 48 180 48 C 252 48 312 108 312 230 Q 180 270 48 230 Z", cap, 5)}
        ${circ(120, 150, 16, dot, 3)}
        ${circ(200, 120, 18, dot, 3)}
        ${circ(250, 170, 14, dot, 3)}
        ${path("M 118 230 L 108 430 Q 180 468 252 430 L 242 230 Z", stem, 5)}
        ${eyesFace(180, 320, 1.05, mode, side)}
      `;
      return piece(360, 500, `Kawaii mushroom paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  crown: {
    title: "Crown", width: 360, height: 500,
    draw: (mode, side) => {
      const gold = paint(mode, "#E8B84A");
      const gem = paint(mode, "#E24B5A");
      const inner = `
        ${path("M 48 340 L 48 180 L 108 250 L 180 120 L 252 250 L 312 180 L 312 340 Z", gold, 5)}
        ${rect(48, 340, 264, 56, gold, 5, 10)}
        ${circ(180, 200, 14, gem, 3)}
        ${circ(108, 250, 10, paint(mode, "#4A90C8"), 2.6)}
        ${circ(252, 250, 10, paint(mode, "#6FBF6A"), 2.6)}
        ${eyesFace(180, 300, 1.0, mode, side)}
      `;
      return piece(360, 500, `Crown paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  butterfly: {
    title: "Butterfly", width: 420, height: 400,
    draw: (mode, side) => {
      const wing = paint(mode, "#C9A0DC");
      const body = paint(mode, "#5A4A6A");
      const inner = `
        ${oval(120, 160, 78, 70, wing, 4.5)}
        ${oval(300, 160, 78, 70, wing, 4.5)}
        ${oval(130, 260, 64, 58, paint(mode, "#F4A0B4"), 4.5)}
        ${oval(290, 260, 64, 58, paint(mode, "#F4A0B4"), 4.5)}
        ${oval(210, 210, 22, 90, body, 4)}
        ${line("M 210 120 Q 180 70 160 88", 3.2)}
        ${line("M 210 120 Q 240 70 260 88", 3.2)}
        ${eyesFace(210, 180, 0.7, mode, side)}
      `;
      return piece(420, 400, `Butterfly paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "paw-print": {
    title: "Paw Print", width: 360, height: 500,
    draw: (mode, side) => {
      const pad = paint(mode, "#F4A8A0");
      const inner = `
        ${oval(180, 310, 78, 68, pad, 5)}
        ${oval(100, 200, 32, 40, pad, 4.2)}
        ${oval(150, 150, 32, 40, pad, 4.2)}
        ${oval(210, 150, 32, 40, pad, 4.2)}
        ${oval(260, 200, 32, 40, pad, 4.2)}
        ${eyesFace(180, 310, 0.9, mode, side)}
      `;
      return piece(360, 500, `Paw print paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "gummy-bear": {
    title: "Gummy Bear", width: 360, height: 500,
    draw: (mode, side) => {
      const gum = paint(mode, "#E24B5A");
      const inner = `
        ${circ(108, 128, 32, gum, 4)}
        ${circ(252, 128, 32, gum, 4)}
        ${oval(180, 230, 100, 90, gum, 5)}
        ${oval(180, 360, 110, 90, gum, 5)}
        ${oval(100, 340, 28, 48, gum, 4)}
        ${oval(260, 340, 28, 48, gum, 4)}
        ${eyesFace(180, 220, 1.05, mode, side)}
      `;
      return piece(360, 500, `Gummy bear paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  lollipop: {
    title: "Lollipop", width: 360, height: 500,
    draw: (mode, side) => {
      const candy = paint(mode, "#F4A0B4");
      const stick = paint(mode, "#F7E7C6");
      const inner = `
        ${rect(168, 250, 24, 210, stick, 4, 10)}
        ${circ(180, 168, 120, candy, 5)}
        ${path("M 180 48 A 120 120 0 0 1 300 168", "none", 0)}
        ${line("M 120 120 Q 180 168 240 120", 6, paint(mode, "#E24B5A"))}
        ${line("M 100 180 Q 180 220 260 180", 6, paint(mode, "#4A90C8"))}
        ${eyesFace(180, 168, 1.05, mode, side)}
      `;
      return piece(360, 500, `Lollipop paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "cotton-candy": {
    title: "Cotton Candy", width: 360, height: 500,
    draw: (mode, side) => {
      const fluff = paint(mode, "#F7C6D4");
      const stick = paint(mode, "#F7E7C6");
      const inner = `
        ${rect(168, 300, 24, 160, stick, 4, 10)}
        ${circ(140, 200, 70, fluff, 4.5)}
        ${circ(220, 190, 78, fluff, 4.5)}
        ${circ(180, 140, 64, fluff, 4.5)}
        ${circ(180, 230, 72, fluff, 4.5)}
        ${eyesFace(180, 190, 1.05, mode, side)}
      `;
      return piece(360, 500, `Cotton candy paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "magic-wand": {
    title: "Magic Wand", width: 360, height: 500,
    draw: (mode, side) => {
      const star = paint(mode, "#F5C518");
      const stick = paint(mode, "#C9A0DC");
      const inner = `
        ${rect(168, 200, 24, 250, stick, 4, 10)}
        <path d="${starPath(180, 140, 92, 40)}" fill="${star}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        ${eyesFace(180, 140, 0.85, mode, side)}
      `;
      return piece(360, 500, `Magic wand paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "crystal-gem": {
    title: "Crystal Gem", width: 360, height: 500,
    draw: (mode, side) => {
      const gem = paint(mode, "#7EC8E3");
      const inner = `
        ${path("M 180 48 L 300 180 L 250 430 L 110 430 L 60 180 Z", gem, 5)}
        ${line("M 180 48 L 180 430", 3)}
        ${line("M 60 180 L 300 180", 3)}
        ${line("M 180 180 L 110 430", 3)}
        ${line("M 180 180 L 250 430", 3)}
        ${eyesFace(180, 250, 1.0, mode, side)}
      `;
      return piece(360, 500, `Crystal gem paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  tulip: {
    title: "Tulip", width: 360, height: 500,
    draw: (mode, side) => {
      const bloom = paint(mode, "#E24B7A");
      const stem = paint(mode, "#3E9A68");
      const inner = `
        ${rect(168, 250, 24, 200, stem, 4, 8)}
        ${path("M 180 250 Q 80 220 90 140 Q 140 180 180 120 Q 220 180 270 140 Q 280 220 180 250 Z", bloom, 5)}
        ${path("M 180 340 Q 100 320 88 380 Q 150 360 180 340 Z", stem, 3.6)}
        ${eyesFace(180, 190, 0.95, mode, side)}
      `;
      return piece(360, 500, `Tulip paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  clover: {
    title: "Clover", width: 360, height: 500,
    draw: (mode, side) => {
      const leaf = paint(mode, "#3E9A68");
      const inner = `
        ${circ(180, 168, 62, leaf, 4.5)}
        ${circ(118, 240, 62, leaf, 4.5)}
        ${circ(242, 240, 62, leaf, 4.5)}
        ${circ(180, 300, 62, leaf, 4.5)}
        ${rect(168, 340, 24, 110, leaf, 4, 8)}
        ${eyesFace(180, 240, 0.95, mode, side)}
      `;
      return piece(360, 500, `Clover paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "dreamy-cloud": {
    title: "Dreamy Cloud", width: 420, height: 400,
    draw: (mode, side) => {
      const cloud = paint(mode, "#D6E8F5");
      const inner = `
        ${circ(140, 190, 72, cloud, 5)}
        ${circ(230, 150, 90, cloud, 5)}
        ${circ(316, 196, 66, cloud, 5)}
        ${rect(120, 196, 220, 86, cloud, 0, 0)}
        ${path("M 86 250 Q 210 300 348 250 L 330 270 Q 210 310 100 270 Z", cloud, 5)}
        ${eyesFace(220, 196, 1.05, mode, side)}
      `;
      return piece(420, 400, `Dreamy cloud paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "teddy-heart": {
    title: "Teddy Heart", width: 360, height: 500,
    draw: (mode, side) => {
      const fur = paint(mode, "#C4844A");
      const heart = paint(mode, "#E24B7A");
      const inner = `
        ${circ(108, 128, 32, fur, 4)}
        ${circ(252, 128, 32, fur, 4)}
        ${oval(180, 250, 120, 140, fur, 5)}
        ${path("M 180 360 C 130 320 124 280 150 262 C 166 250 180 268 180 280 C 180 268 194 250 210 262 C 236 280 230 320 180 360 Z", heart, 3.6)}
        ${eyesFace(180, 210, 1.08, mode, side)}
      `;
      return piece(360, 500, `Teddy heart paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "boba-charm": {
    title: "Boba Charm", width: 360, height: 500,
    draw: (mode, side) => {
      const cup = paint(mode, "#F4D7B0");
      const tea = paint(mode, "#C9844A");
      const pearl = paint(mode, "#3A2A22");
      const inner = `
        ${circ(180, 78, 18, paint(mode, "#E8B84A"), 3.4)}
        ${path("M 96 140 L 264 140 L 246 430 Q 244 456 220 456 L 140 456 Q 116 456 114 430 Z", cup, 5)}
        ${path("M 112 210 L 248 210 L 236 400 L 124 400 Z", tea, 3.6)}
        ${circ(150, 370, 10, pearl, 2.6)}
        ${circ(180, 382, 10, pearl, 2.6)}
        ${circ(210, 370, 10, pearl, 2.6)}
        ${eyesFace(180, 280, 1.0, mode, side)}
      `;
      return piece(360, 500, `Boba charm paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
};

export const schoolDesigns = {
  pencil: {
    title: "Pencil", width: 360, height: 500,
    draw: (mode, side) => {
      const wood = paint(mode, "#F6E2B8");
      const body = paint(mode, "#F5C518");
      const eraser = paint(mode, "#F4A0B4");
      const metal = paint(mode, "#C0C8D0");
      const inner = `
        ${path("M 180 28 L 230 120 L 130 120 Z", wood, 4.5)}
        ${path("M 180 28 L 196 78 L 164 78 Z", INK, 0)}
        ${rect(130, 120, 100, 250, body, 5, 6)}
        ${rect(130, 370, 100, 36, metal, 4, 4)}
        ${rect(130, 406, 100, 56, eraser, 4.5, 10)}
        ${eyesFace(180, 230, 0.95, mode, side)}
      `;
      return piece(360, 500, `Pencil paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  notebook: {
    title: "Notebook", width: 360, height: 500,
    draw: (mode, side) => {
      const cover = paint(mode, "#4A90C8");
      const page = paint(mode, "#FFFBFF");
      const inner = `
        ${rect(78, 48, 220, 410, cover, 5, 16)}
        ${rect(108, 72, 170, 362, page, 3.6, 8)}
        ${circ(78, 100, 10, paint(mode, "#C0C8D0"), 2.6)}
        ${circ(78, 160, 10, paint(mode, "#C0C8D0"), 2.6)}
        ${circ(78, 220, 10, paint(mode, "#C0C8D0"), 2.6)}
        ${circ(78, 280, 10, paint(mode, "#C0C8D0"), 2.6)}
        ${circ(78, 340, 10, paint(mode, "#C0C8D0"), 2.6)}
        ${circ(78, 400, 10, paint(mode, "#C0C8D0"), 2.6)}
        ${eyesFace(193, 230, 1.05, mode, side)}
      `;
      return piece(360, 500, `Notebook paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  backpack: {
    title: "Backpack", width: 360, height: 500,
    draw: (mode, side) => {
      const bag = paint(mode, "#E07030");
      const pocket = paint(mode, "#C45A20");
      const inner = `
        ${path("M 120 78 Q 180 36 240 78", "none", 5)}
        ${rect(70, 108, 220, 320, bag, 5, 36)}
        ${rect(108, 250, 144, 110, pocket, 4, 16)}
        ${rect(150, 200, 60, 28, paint(mode, "#E8B84A"), 3.2, 8)}
        ${eyesFace(180, 180, 1.05, mode, side)}
      `;
      return piece(360, 500, `Backpack paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "crayon-box": {
    title: "Crayon Box", width: 360, height: 500,
    draw: (mode, side) => {
      const box = paint(mode, "#F5C518");
      const colors = ["#E24B5A", "#4A90C8", "#6FBF6A", "#C9A0DC"];
      const crayons = colors.map((c, i) => rect(92 + i * 46, 48, 28, 140, paint(mode, c), 3.2, 6)).join("");
      const inner = `
        ${crayons}
        ${rect(58, 168, 244, 260, box, 5, 16)}
        ${eyesFace(180, 290, 1.08, mode, side)}
      `;
      return piece(360, 500, `Crayon box paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "milk-box": {
    title: "School Milk Box", width: 360, height: 500,
    draw: (mode, side) => {
      const carton = paint(mode, "#F7FBFF");
      const band = paint(mode, "#4A90C8");
      const inner = `
        ${path("M 90 78 L 270 78 L 286 140 L 286 448 L 74 448 L 74 140 Z", carton, 5)}
        ${path("M 90 78 L 180 36 L 270 78", carton, 4.5)}
        ${rect(74, 168, 212, 36, band, 3.4, 0)}
        ${eyesFace(180, 300, 1.08, mode, side)}
      `;
      return piece(360, 500, `School milk box paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "teacher-apple": {
    title: "Teacher Apple", width: 360, height: 500,
    draw: (mode, side) => {
      const fruit = paint(mode, "#D6453D");
      const leaf = paint(mode, "#3E9A68");
      const inner = `
        ${path("M 180 148 C 78 148 48 250 78 350 C 104 430 150 456 180 430 C 210 456 256 430 282 350 C 312 250 282 148 180 148 Z", fruit, 5)}
        ${rect(172, 78, 16, 72, paint(mode, "#8B5A2B"), 3.2, 6)}
        ${path("M 188 108 Q 240 78 252 128 Q 214 118 188 108 Z", leaf, 3.4)}
        ${rect(148, 300, 64, 18, paint(mode, "#F5C518"), 2.6, 4)}
        ${eyesFace(180, 250, 1.08, mode, side)}
      `;
      return piece(360, 500, `Teacher apple paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  eraser: {
    title: "Eraser", width: 420, height: 300,
    draw: (mode, side) => {
      const body = paint(mode, "#F4A0B4");
      const sleeve = paint(mode, "#4A90C8");
      const inner = `
        ${rect(36, 70, 348, 160, body, 5, 28)}
        ${rect(150, 70, 120, 160, sleeve, 4, 0)}
        ${eyesFace(210, 140, 1.05, mode, side)}
      `;
      return piece(420, 300, `Eraser paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  ruler: {
    title: "Ruler", width: 480, height: 220,
    draw: (mode, side) => {
      const body = paint(mode, "#F6E27A");
      const ticks = Array.from({ length: 11 }, (_, i) => line(`M ${48 + i * 38} 48 L ${48 + i * 38} ${i % 2 === 0 ? 78 : 66}`, 3)).join("");
      const inner = `
        ${rect(24, 36, 432, 148, body, 5, 16)}
        ${ticks}
        ${eyesFace(240, 120, 0.95, mode, side)}
      `;
      return piece(480, 220, `Ruler paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "school-bus": {
    title: "School Bus", width: 480, height: 300,
    draw: (mode, side) => {
      const bus = paint(mode, "#F5C518");
      const window = paint(mode, "#D6E8F5");
      const inner = `
        ${rect(36, 70, 408, 150, bus, 5, 28)}
        ${rect(70, 96, 70, 52, window, 3.2, 8)}
        ${rect(156, 96, 70, 52, window, 3.2, 8)}
        ${rect(242, 96, 70, 52, window, 3.2, 8)}
        ${rect(328, 96, 70, 52, window, 3.2, 8)}
        ${circ(120, 230, 28, paint(mode, "#2A241C"), 4)}
        ${circ(360, 230, 28, paint(mode, "#2A241C"), 4)}
        ${eyesFace(240, 168, 0.9, mode, side)}
      `;
      return piece(480, 300, `School bus paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "glue-stick": {
    title: "Glue Stick", width: 360, height: 500,
    draw: (mode, side) => {
      const body = paint(mode, "#F7FBFF");
      const cap = paint(mode, "#4A90C8");
      const glue = paint(mode, "#F6E27A");
      const inner = `
        ${rect(118, 48, 124, 70, cap, 4.5, 16)}
        ${rect(128, 110, 104, 48, glue, 3.6, 8)}
        ${rect(108, 150, 144, 300, body, 5, 24)}
        ${eyesFace(180, 290, 1.05, mode, side)}
      `;
      return piece(360, 500, `Glue stick paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
};
