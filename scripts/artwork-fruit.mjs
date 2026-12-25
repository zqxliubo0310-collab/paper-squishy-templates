import {
  INK, paint, piece, eyesFace, oval, circ, rect, path, line,
} from "./artwork-kit.mjs";

export const fruitDesigns = {
  strawberry: {
    title: "Strawberry", width: 360, height: 500,
    draw: (mode, side) => {
      const berry = paint(mode, "#E24B5A");
      const leaf = paint(mode, "#3E9A68");
      const seed = mode === "color" ? "#F7E7C6" : INK;
      const inner = `
        ${path("M 180 148 C 78 168 58 280 180 448 C 302 280 282 168 180 148 Z", berry, 5)}
        ${path("M 108 156 Q 140 78 180 132 Q 220 78 252 156 Q 180 128 108 156 Z", leaf, 4)}
        ${circ(140, 250, 4, seed, 0)}
        ${circ(180, 230, 4, seed, 0)}
        ${circ(220, 250, 4, seed, 0)}
        ${circ(160, 300, 4, seed, 0)}
        ${circ(200, 310, 4, seed, 0)}
        ${eyesFace(180, 270, 1.1, mode, side)}
      `;
      return piece(360, 500, `Strawberry paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  watermelon: {
    title: "Watermelon", width: 360, height: 500,
    draw: (mode, side) => {
      const rind = paint(mode, "#2F7A58");
      const flesh = paint(mode, "#E24B5A");
      const inner = `
        ${path("M 36 168 Q 180 48 324 168 L 324 250 Q 180 430 36 250 Z", rind, 5)}
        ${path("M 60 188 Q 180 88 300 188 L 300 246 Q 180 400 60 246 Z", flesh, 4)}
        ${circ(140, 230, 5, INK, 0)}
        ${circ(180, 210, 5, INK, 0)}
        ${circ(220, 230, 5, INK, 0)}
        ${eyesFace(180, 270, 1.05, mode, side)}
      `;
      return piece(360, 500, `Watermelon paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  peach: {
    title: "Peach", width: 360, height: 500,
    draw: (mode, side) => {
      const fruit = paint(mode, "#F4A07A");
      const leaf = paint(mode, "#3E9A68");
      const inner = `
        ${circ(180, 270, 148, fruit, 5)}
        ${line("M 180 130 Q 168 270 180 410", 3.2)}
        ${path("M 180 122 Q 230 78 248 128 Q 210 118 180 122 Z", leaf, 3.4)}
        ${eyesFace(180, 270, 1.12, mode, side)}
      `;
      return piece(360, 500, `Peach paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  avocado: {
    title: "Avocado", width: 360, height: 500,
    draw: (mode, side) => {
      const skin = paint(mode, "#3E6B3A");
      const flesh = paint(mode, "#D8E8A0");
      const pit = paint(mode, "#8B5A2B");
      const inner = `
        ${path("M 180 48 C 268 48 318 140 310 250 C 302 380 250 456 180 456 C 110 456 58 380 50 250 C 42 140 92 48 180 48 Z", skin, 5)}
        ${path("M 180 88 C 246 88 282 160 276 250 C 270 352 232 416 180 416 C 128 416 90 352 84 250 C 78 160 114 88 180 88 Z", flesh, 4)}
        ${circ(180, 280, 42, pit, 4)}
        ${eyesFace(180, 180, 1.0, mode, side)}
      `;
      return piece(360, 500, `Avocado paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  banana: {
    title: "Banana", width: 360, height: 500,
    draw: (mode, side) => {
      const peel = paint(mode, "#F5C518");
      const inner = `
        ${path("M 92 78 C 48 160 58 320 140 430 C 168 456 210 448 214 414 C 150 330 148 180 176 96 C 186 68 140 48 92 78 Z", peel, 5)}
        ${path("M 176 96 C 230 70 300 120 292 210 C 286 280 240 360 214 414", "none", 5)}
        ${path("M 176 96 C 248 78 318 140 304 230 C 292 310 240 380 214 414 C 210 448 168 456 140 430", peel, 5)}
        ${eyesFace(200, 240, 1.05, mode, side)}
      `;
      return piece(360, 500, `Banana paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  pineapple: {
    title: "Pineapple", width: 360, height: 500,
    draw: (mode, side) => {
      const fruit = paint(mode, "#F5C518");
      const leaf = paint(mode, "#3E9A68");
      const inner = `
        ${path("M 180 36 L 150 120 L 180 96 L 210 120 Z", leaf, 3.6)}
        ${path("M 140 48 L 128 128 L 168 108 Z", leaf, 3.4)}
        ${path("M 220 48 L 232 128 L 192 108 Z", leaf, 3.4)}
        ${oval(180, 290, 118, 150, fruit, 5)}
        ${line("M 90 230 L 270 350", 3)}
        ${line("M 90 290 L 270 410", 3)}
        ${line("M 270 230 L 90 350", 3)}
        ${line("M 270 290 L 90 410", 3)}
        ${eyesFace(180, 280, 1.05, mode, side)}
      `;
      return piece(360, 500, `Pineapple paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  cherry: {
    title: "Cherry", width: 360, height: 500,
    draw: (mode, side) => {
      const fruit = paint(mode, "#C44536");
      const stem = paint(mode, "#2F7A58");
      const inner = `
        ${line("M 180 78 Q 140 140 128 200", 4, stem)}
        ${line("M 180 78 Q 230 140 242 200", 4, stem)}
        ${path("M 180 78 Q 210 48 248 78 Q 210 70 180 78 Z", stem, 3)}
        ${circ(128, 280, 88, fruit, 5)}
        ${circ(242, 292, 84, fruit, 5)}
        ${eyesFace(128, 276, 0.95, mode, side)}
      `;
      return piece(360, 500, `Cherry paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  lemon: {
    title: "Lemon", width: 360, height: 500,
    draw: (mode, side) => {
      const fruit = paint(mode, "#F6E27A");
      const inner = `
        ${path("M 180 78 C 280 78 330 180 310 280 C 290 390 230 448 180 448 C 130 448 70 390 50 280 C 30 180 80 78 180 78 Z", fruit, 5)}
        ${eyesFace(180, 270, 1.12, mode, side)}
      `;
      return piece(360, 500, `Lemon paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  mango: {
    title: "Mango", width: 360, height: 500,
    draw: (mode, side) => {
      const fruit = paint(mode, "#F0A030");
      const leaf = paint(mode, "#3E9A68");
      const inner = `
        ${path("M 150 78 C 250 60 330 150 310 270 C 292 390 210 456 140 430 C 60 400 40 280 70 180 C 90 110 110 88 150 78 Z", fruit, 5)}
        ${path("M 150 86 Q 190 40 230 86 Q 190 78 150 86 Z", leaf, 3.4)}
        ${eyesFace(190, 260, 1.08, mode, side)}
      `;
      return piece(360, 500, `Mango paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  orange: {
    title: "Orange", width: 360, height: 500,
    draw: (mode, side) => {
      const fruit = paint(mode, "#F08A2A");
      const leaf = paint(mode, "#3E9A68");
      const inner = `
        ${circ(180, 270, 148, fruit, 5)}
        ${path("M 180 122 Q 220 78 248 128 Q 210 120 180 122 Z", leaf, 3.4)}
        ${circ(180, 128, 8, paint(mode, "#C4844A"), 2.6)}
        ${eyesFace(180, 270, 1.12, mode, side)}
      `;
      return piece(360, 500, `Orange paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  apple: {
    title: "Apple", width: 360, height: 500,
    draw: (mode, side) => {
      const fruit = paint(mode, "#D6453D");
      const leaf = paint(mode, "#3E9A68");
      const inner = `
        ${path("M 180 148 C 78 148 48 250 78 350 C 104 430 150 456 180 430 C 210 456 256 430 282 350 C 312 250 282 148 180 148 Z", fruit, 5)}
        ${rect(172, 78, 16, 72, paint(mode, "#8B5A2B"), 3.2, 6)}
        ${path("M 188 108 Q 240 78 252 128 Q 214 118 188 108 Z", leaf, 3.4)}
        ${eyesFace(180, 280, 1.1, mode, side)}
      `;
      return piece(360, 500, `Apple paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  grape: {
    title: "Grape", width: 360, height: 500,
    draw: (mode, side) => {
      const fruit = paint(mode, "#7B4BB0");
      const leaf = paint(mode, "#3E9A68");
      const inner = `
        ${path("M 180 48 Q 230 78 200 120 Q 180 100 180 48 Z", leaf, 3.4)}
        ${circ(180, 150, 36, fruit, 4)}
        ${circ(132, 200, 36, fruit, 4)}
        ${circ(228, 200, 36, fruit, 4)}
        ${circ(108, 268, 36, fruit, 4)}
        ${circ(180, 268, 36, fruit, 4)}
        ${circ(252, 268, 36, fruit, 4)}
        ${circ(140, 336, 36, fruit, 4)}
        ${circ(220, 336, 36, fruit, 4)}
        ${circ(180, 400, 36, fruit, 4)}
        ${eyesFace(180, 268, 0.9, mode, side)}
      `;
      return piece(360, 500, `Grape paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  kiwi: {
    title: "Kiwi", width: 360, height: 500,
    draw: (mode, side) => {
      const skin = paint(mode, "#8B6A3A");
      const flesh = paint(mode, "#C5D86A");
      const inner = `
        ${oval(180, 260, 140, 160, skin, 5)}
        ${oval(180, 260, 108, 128, flesh, 4)}
        ${circ(180, 260, 22, paint(mode, "#F4F0C8"), 3)}
        ${eyesFace(180, 200, 0.95, mode, side)}
      `;
      return piece(360, 500, `Kiwi paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  blueberry: {
    title: "Blueberry", width: 360, height: 500,
    draw: (mode, side) => {
      const fruit = paint(mode, "#3A4A9A");
      const crown = paint(mode, "#2A3468");
      const inner = `
        ${circ(180, 270, 148, fruit, 5)}
        ${path("M 140 140 L 156 108 L 180 140 L 204 108 L 220 140 L 180 128 Z", crown, 3.2)}
        ${eyesFace(180, 270, 1.12, mode, side)}
      `;
      return piece(360, 500, `Blueberry paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  coconut: {
    title: "Coconut", width: 360, height: 500,
    draw: (mode, side) => {
      const husk = paint(mode, "#8B5A3C");
      const meat = paint(mode, "#FFF8EE");
      const inner = `
        ${circ(180, 270, 148, husk, 5)}
        ${circ(180, 270, 108, meat, 4)}
        ${circ(148, 230, 10, INK, 0)}
        ${circ(212, 230, 10, INK, 0)}
        ${circ(180, 268, 10, INK, 0)}
        ${eyesFace(180, 310, 1.0, mode, side)}
      `;
      return piece(360, 500, `Coconut paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
};
