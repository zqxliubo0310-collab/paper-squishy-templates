import {
  INK, paint, piece, eyesFace, oval, circ, rect, path, line, starPath,
} from "./artwork-kit.mjs";

export const christmasDesigns = {
  santa: {
    title: "Santa", width: 360, height: 500,
    draw: (mode, side) => {
      const suit = paint(mode, "#C44536");
      const fur = paint(mode, "#FFFBFF");
      const skin = paint(mode, "#F6D2B0");
      const inner = `
        ${path("M 70 176 C 78 70 140 36 196 48 C 268 62 300 120 286 176 L 248 160 C 236 96 128 96 112 160 Z", suit, 5)}
        ${circ(286, 86, 24, fur, 4)}
        ${rect(78, 164, 204, 40, fur, 4, 14)}
        ${oval(180, 248, 96, 88, skin, 5)}
        ${path("M 92 292 Q 180 250 268 292 Q 250 390 180 404 Q 110 390 92 292 Z", fur, 4.2)}
        ${oval(180, 430, 108, 48, suit, 5)}
        ${eyesFace(180, 236, 1.02, mode, side)}
      `;
      return piece(360, 500, `Santa paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  reindeer: {
    title: "Reindeer", width: 360, height: 500,
    draw: (mode, side) => {
      const fur = paint(mode, "#C4844A");
      const antler = paint(mode, "#8B5A2B");
      const nose = paint(mode, "#E24B5A");
      const inner = `
        ${path("M 118 168 L 96 78 L 62 96 L 78 58 L 118 78 L 132 42 L 148 88 L 128 168 Z", antler, 3.6)}
        ${path("M 242 168 L 264 78 L 298 96 L 282 58 L 242 78 L 228 42 L 212 88 L 232 168 Z", antler, 3.6)}
        ${path("M 78 188 L 108 108 L 150 176 Z", fur, 4.5)}
        ${path("M 282 188 L 252 108 L 210 176 Z", fur, 4.5)}
        ${oval(180, 286, 124, 150, fur, 5)}
        ${circ(180, 278, 16, nose, 3.2)}
        ${eyesFace(180, 240, 1.08, mode, side)}
      `;
      return piece(360, 500, `Reindeer paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  stocking: {
    title: "Stocking", width: 360, height: 500,
    draw: (mode, side) => {
      const red = paint(mode, "#C44536");
      const cuff = paint(mode, "#FFFBFF");
      const inner = `
        ${path("M 108 48 L 252 48 L 252 250 Q 252 330 300 360 Q 330 390 300 430 Q 250 468 180 430 Q 120 468 92 420 Q 70 380 108 340 L 108 48 Z", red, 5)}
        ${rect(96, 48, 168, 56, cuff, 4.2, 12)}
        ${eyesFace(180, 220, 1.08, mode, side)}
      `;
      return piece(360, 500, `Stocking paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "gift-box": {
    title: "Gift Box", width: 360, height: 500,
    draw: (mode, side) => {
      const box = paint(mode, "#2F7A58");
      const ribbon = paint(mode, "#C44536");
      const inner = `
        ${rect(58, 168, 244, 250, box, 5, 18)}
        ${rect(48, 128, 264, 56, box, 5, 12)}
        ${rect(162, 128, 36, 290, ribbon, 3.6, 4)}
        ${rect(48, 188, 264, 32, ribbon, 3.6, 4)}
        ${path("M 180 128 C 140 78 108 108 148 128 C 108 148 140 178 180 128 Z", ribbon, 3.6)}
        ${path("M 180 128 C 220 78 252 108 212 128 C 252 148 220 178 180 128 Z", ribbon, 3.6)}
        ${eyesFace(180, 300, 1.08, mode, side)}
      `;
      return piece(360, 500, `Gift box paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "hot-cocoa": {
    title: "Hot Cocoa", width: 360, height: 500,
    draw: (mode, side) => {
      const mug = paint(mode, "#C44536");
      const cream = paint(mode, "#FFF8EE");
      const cocoa = paint(mode, "#6B3E28");
      const inner = `
        ${path("M 268 220 Q 330 220 330 290 Q 330 350 268 350", mug, 5)}
        ${path("M 70 188 L 278 188 L 258 430 Q 256 456 232 456 L 116 456 Q 92 456 90 430 Z", mug, 5)}
        ${oval(174, 188, 112, 28, cream, 4.5)}
        ${path("M 96 230 L 252 230 L 240 300 L 108 300 Z", cocoa, 3.4)}
        ${circ(140, 168, 16, cream, 3)}
        ${circ(174, 156, 18, cream, 3)}
        ${circ(210, 168, 16, cream, 3)}
        ${eyesFace(174, 340, 1.08, mode, side)}
      `;
      return piece(360, 500, `Hot cocoa paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  ornament: {
    title: "Ornament", width: 360, height: 500,
    draw: (mode, side) => {
      const ball = paint(mode, "#C44536");
      const cap = paint(mode, "#E8B84A");
      const stripe = paint(mode, "#F7E7C6");
      const inner = `
        ${rect(162, 48, 36, 36, cap, 3.6, 6)}
        ${path("M 180 48 Q 180 28 196 28", "none", 0)}
        ${line("M 180 48 Q 196 28 210 48", 3.4)}
        ${circ(180, 270, 148, ball, 5)}
        ${path("M 48 250 Q 180 210 312 250", stripe, 8)}
        ${path("M 56 310 Q 180 270 304 310", stripe, 8)}
        ${eyesFace(180, 270, 1.1, mode, side)}
      `;
      return piece(360, 500, `Ornament paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  wreath: {
    title: "Wreath", width: 360, height: 500,
    draw: (mode, side) => {
      const leaf = paint(mode, "#2F7A58");
      const berry = paint(mode, "#C44536");
      const bow = paint(mode, "#C44536");
      const inner = `
        ${circ(180, 250, 148, leaf, 5)}
        ${circ(180, 250, 78, "#fff", 5)}
        ${circ(118, 168, 10, berry, 2.6)}
        ${circ(242, 168, 10, berry, 2.6)}
        ${circ(108, 300, 10, berry, 2.6)}
        ${circ(252, 300, 10, berry, 2.6)}
        ${path("M 180 390 C 140 350 118 390 156 410 C 140 430 180 448 180 410 C 180 448 220 430 204 410 C 242 390 220 350 180 390 Z", bow, 3.6)}
        ${eyesFace(180, 250, 0.95, mode, side)}
      `;
      return piece(360, 500, `Wreath paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "polar-bear": {
    title: "Polar Bear", width: 360, height: 500,
    draw: (mode, side) => {
      const fur = paint(mode, "#FFFBFF");
      const scarf = paint(mode, "#C44536");
      const inner = `
        ${circ(100, 132, 40, fur, 4.5)}
        ${circ(260, 132, 40, fur, 4.5)}
        ${oval(180, 286, 132, 154, fur, 5)}
        ${path("M 96 300 C 120 340 240 340 264 300 C 250 348 110 348 96 300 Z", scarf, 4)}
        ${eyesFace(180, 240, 1.1, mode, side)}
      `;
      return piece(360, 500, `Polar bear paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "elf-hat": {
    title: "Elf Hat", width: 360, height: 500,
    draw: (mode, side) => {
      const hat = paint(mode, "#2F7A58");
      const cuff = paint(mode, "#C44536");
      const pom = paint(mode, "#E8B84A");
      const inner = `
        ${path("M 180 36 L 300 340 L 60 340 Z", hat, 5)}
        ${rect(52, 328, 256, 56, cuff, 4.5, 16)}
        ${circ(180, 48, 22, pom, 4)}
        ${eyesFace(180, 250, 1.05, mode, side)}
      `;
      return piece(360, 500, `Elf hat paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "snow-globe": {
    title: "Snow Globe", width: 360, height: 500,
    draw: (mode, side) => {
      const glass = paint(mode, "#D6E8F5");
      const base = paint(mode, "#8B5A3C");
      const tree = paint(mode, "#2F7A58");
      const inner = `
        ${circ(180, 220, 148, glass, 5)}
        ${path("M 180 140 L 230 230 L 130 230 Z", tree, 3.6)}
        ${rect(168, 230, 24, 28, paint(mode, "#8B5A2B"), 3, 4)}
        ${rect(78, 360, 204, 78, base, 5, 16)}
        ${circ(120, 180, 6, "#fff", 2)}
        ${circ(230, 160, 5, "#fff", 2)}
        ${circ(200, 200, 4, "#fff", 2)}
        ${eyesFace(180, 280, 1.0, mode, side)}
      `;
      return piece(360, 500, `Snow globe paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
};

export const halloweenDesigns = {
  pumpkin: {
    title: "Pumpkin", width: 360, height: 500,
    draw: (mode, side) => {
      const gourd = paint(mode, "#E07030");
      const stem = paint(mode, "#2F7A58");
      const inner = `
        ${rect(168, 48, 24, 48, stem, 3.6, 8)}
        ${oval(180, 280, 148, 140, gourd, 5)}
        ${line("M 180 150 Q 180 280 180 410", 3.2)}
        ${line("M 110 170 Q 90 280 120 400", 3.2)}
        ${line("M 250 170 Q 270 280 240 400", 3.2)}
        ${eyesFace(180, 270, 1.12, mode, side)}
      `;
      return piece(360, 500, `Pumpkin paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  ghost: {
    title: "Ghost", width: 360, height: 500,
    draw: (mode, side) => {
      const sheet = paint(mode, "#FFFBFF");
      const inner = `
        ${path("M 60 220 C 60 88 120 48 180 48 C 240 48 300 88 300 220 L 300 400 Q 270 360 240 400 Q 210 360 180 400 Q 150 360 120 400 Q 90 360 60 400 Z", sheet, 5)}
        ${eyesFace(180, 220, 1.15, mode, side)}
      `;
      return piece(360, 500, `Ghost paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "black-cat": {
    title: "Black Cat", width: 360, height: 500,
    draw: (mode, side) => {
      const fur = paint(mode, "#2A241C");
      const innerEye = mode === "color" ? "#F5C518" : "#fff";
      const inner = `
        ${path("M 78 168 L 108 48 L 156 148 Z", fur, 4.5)}
        ${path("M 282 168 L 252 48 L 204 148 Z", fur, 4.5)}
        ${oval(180, 286, 128, 150, fur, 5)}
        ${path("M 268 360 Q 340 320 318 420", fur, 4.5)}
        ${side === "front" ? `${circ(148, 236, 11, innerEye, 2.4)}${circ(212, 236, 11, innerEye, 2.4)}${circ(148, 236, 4.5, INK, 0)}${circ(212, 236, 4.5, INK, 0)}<path d="M 162 268 Q 180 282 198 268" fill="none" stroke="${mode === "color" ? "#F4A8A0" : INK}" stroke-width="3.2" stroke-linecap="round"/>` : ""}
      `;
      return piece(360, 500, `Black cat paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "witch-hat": {
    title: "Witch Hat", width: 360, height: 500,
    draw: (mode, side) => {
      const hat = paint(mode, "#3A2A4A");
      const band = paint(mode, "#E8B84A");
      const inner = `
        ${path("M 180 36 L 292 340 L 68 340 Z", hat, 5)}
        ${oval(180, 360, 150, 36, hat, 5)}
        ${rect(108, 300, 144, 28, band, 3.6, 6)}
        ${eyesFace(180, 230, 1.05, mode, side)}
      `;
      return piece(360, 500, `Witch hat paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  bat: {
    title: "Bat", width: 420, height: 400,
    draw: (mode, side) => {
      const wing = paint(mode, "#3A2A4A");
      const inner = `
        ${path("M 210 168 L 188 108 L 210 132 L 232 108 Z", wing, 4)}
        ${path("M 168 200 C 80 120 28 150 48 210 C 20 230 48 280 96 250 C 78 310 140 300 168 250 Z", wing, 4.5)}
        ${path("M 252 200 C 340 120 392 150 372 210 C 400 230 372 280 324 250 C 342 310 280 300 252 250 Z", wing, 4.5)}
        ${oval(210, 220, 52, 70, wing, 4.5)}
        ${eyesFace(210, 214, 0.9, mode, side)}
      `;
      return piece(420, 400, `Bat paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "candy-corn": {
    title: "Candy Corn", width: 360, height: 500,
    draw: (mode, side) => {
      const tip = paint(mode, "#F6E27A");
      const mid = paint(mode, "#E07030");
      const base = paint(mode, "#FFFBFF");
      const inner = `
        ${path("M 180 36 L 300 448 L 60 448 Z", tip, 5)}
        ${path("M 118 220 L 242 220 L 268 340 L 92 340 Z", mid, 0)}
        ${path("M 92 340 L 268 340 L 300 448 L 60 448 Z", base, 0)}
        ${path("M 180 36 L 300 448 L 60 448 Z", "none", 5)}
        ${eyesFace(180, 280, 1.0, mode, side)}
      `;
      return piece(360, 500, `Candy corn paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  skeleton: {
    title: "Skeleton", width: 360, height: 500,
    draw: (mode, side) => {
      const bone = paint(mode, "#FFFBFF");
      const inner = `
        ${circ(180, 140, 78, bone, 5)}
        ${rect(148, 214, 64, 36, bone, 4, 10)}
        ${path("M 108 250 L 252 250 L 236 430 L 124 430 Z", bone, 5)}
        ${line("M 140 290 L 220 290", 3.2)}
        ${line("M 136 330 L 224 330", 3.2)}
        ${line("M 140 370 L 220 370", 3.2)}
        ${side === "front" ? `${circ(154, 132, 12, INK, 0)}${circ(206, 132, 12, INK, 0)}${path("M 168 168 L 180 180 L 192 168", "none", 0)}${line("M 164 176 L 196 176", 3)}` : ""}
      `;
      return piece(360, 500, `Skeleton paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  mummy: {
    title: "Mummy", width: 360, height: 500,
    draw: (mode, side) => {
      const wrap = paint(mode, "#F3E6C8");
      const inner = `
        ${oval(180, 270, 120, 170, wrap, 5)}
        ${line("M 78 180 Q 180 210 282 170", 4)}
        ${line("M 70 230 Q 180 260 290 220", 4)}
        ${line("M 72 290 Q 180 320 288 280", 4)}
        ${line("M 80 350 Q 180 380 280 340", 4)}
        ${eyesFace(180, 220, 1.05, mode, side)}
      `;
      return piece(360, 500, `Mummy paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  frankenstein: {
    title: "Frankenstein", width: 360, height: 500,
    draw: (mode, side) => {
      const skin = paint(mode, "#8FBF6A");
      const hair = paint(mode, "#2A241C");
      const bolt = paint(mode, "#C0C8D0");
      const inner = `
        ${rect(78, 108, 204, 300, skin, 5, 18)}
        ${rect(78, 78, 204, 56, hair, 4.5, 8)}
        ${rect(48, 200, 36, 18, bolt, 3, 4)}
        ${rect(276, 200, 36, 18, bolt, 3, 4)}
        ${eyesFace(180, 230, 1.08, mode, side)}
      `;
      return piece(360, 500, `Frankenstein paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "potion-bottle": {
    title: "Potion Bottle", width: 360, height: 500,
    draw: (mode, side) => {
      const glass = paint(mode, "#C9A0DC");
      const cork = paint(mode, "#C4844A");
      const liquid = paint(mode, "#7B4BB0");
      const inner = `
        ${rect(148, 48, 64, 48, cork, 4, 8)}
        ${rect(156, 92, 48, 48, glass, 4, 6)}
        ${path("M 78 168 Q 78 140 120 140 L 240 140 Q 282 140 282 168 L 300 400 Q 300 456 180 456 Q 60 456 60 400 Z", glass, 5)}
        ${path("M 78 260 L 282 260 L 292 400 Q 292 440 180 440 Q 68 440 68 400 Z", liquid, 3.6)}
        ${eyesFace(180, 320, 1.05, mode, side)}
      `;
      return piece(360, 500, `Potion bottle paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "spider-web": {
    title: "Spider Web", width: 360, height: 500,
    draw: (mode, side) => {
      const web = paint(mode, "#F4F0EA");
      const spider = paint(mode, "#2A241C");
      const inner = `
        ${circ(180, 250, 156, web, 5)}
        ${circ(180, 250, 110, "none", 3)}
        ${circ(180, 250, 64, "none", 3)}
        ${line("M 180 94 L 180 406", 3)}
        ${line("M 48 250 L 312 250", 3)}
        ${line("M 78 142 L 282 358", 3)}
        ${line("M 282 142 L 78 358", 3)}
        ${circ(180, 250, 22, spider, 3.4)}
        ${eyesFace(180, 248, 0.7, mode, side)}
      `;
      return piece(360, 500, `Spider web paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "haunted-house": {
    title: "Haunted House", width: 360, height: 500,
    draw: (mode, side) => {
      const wall = paint(mode, "#5A4A6A");
      const roof = paint(mode, "#2A241C");
      const window = paint(mode, "#F5C518");
      const inner = `
        ${path("M 48 220 L 180 78 L 312 220 Z", roof, 5)}
        ${rect(72, 220, 216, 220, wall, 5, 8)}
        ${rect(108, 260, 48, 48, window, 3.2, 4)}
        ${rect(204, 260, 48, 48, window, 3.2, 4)}
        ${rect(150, 340, 60, 100, paint(mode, "#3A2A22"), 3.4, 6)}
        ${eyesFace(180, 200, 0.9, mode, side)}
      `;
      return piece(360, 500, `Haunted house paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  cauldron: {
    title: "Cauldron", width: 360, height: 500,
    draw: (mode, side) => {
      const pot = paint(mode, "#2A3A3A");
      const brew = paint(mode, "#6FBF6A");
      const inner = `
        ${path("M 70 200 Q 60 200 70 230 L 90 400 Q 180 456 270 400 L 290 230 Q 300 200 290 200 Z", pot, 5)}
        ${oval(180, 200, 118, 32, brew, 4.5)}
        ${circ(140, 168, 16, brew, 3)}
        ${circ(180, 148, 20, brew, 3)}
        ${circ(220, 168, 16, brew, 3)}
        ${eyesFace(180, 310, 1.08, mode, side)}
      `;
      return piece(360, 500, `Cauldron paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "grim-reaper": {
    title: "Grim Reaper", width: 360, height: 500,
    draw: (mode, side) => {
      const cloak = paint(mode, "#2A241C");
      const skull = paint(mode, "#FFFBFF");
      const inner = `
        ${path("M 70 180 C 70 70 130 36 180 36 C 230 36 290 70 290 180 L 310 456 L 50 456 Z", cloak, 5)}
        ${circ(180, 200, 62, skull, 4.5)}
        ${side === "front" ? `${circ(158, 192, 10, INK, 0)}${circ(202, 192, 10, INK, 0)}${line("M 164 228 L 196 228", 3)}` : ""}
      `;
      return piece(360, 500, `Grim reaper paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  "halloween-cupcake": {
    title: "Halloween Cupcake", width: 360, height: 500,
    draw: (mode, side) => {
      const cake = paint(mode, "#E8B86A");
      const frost = paint(mode, "#7B4BB0");
      const liner = paint(mode, "#2A241C");
      const inner = `
        ${path("M 78 248 L 102 438 Q 180 468 258 438 L 282 248 Z", liner, 5)}
        ${path("M 70 248 C 70 168 118 128 180 128 C 242 128 290 168 290 248 C 250 228 210 248 180 236 C 150 248 110 228 70 248 Z", frost, 5)}
        ${circ(180, 112, 16, paint(mode, "#E07030"), 3.4)}
        ${eyesFace(180, 188, 1.05, mode, side)}
      `;
      return piece(360, 500, `Halloween cupcake paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
};
