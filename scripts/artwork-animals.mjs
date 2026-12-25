import {
  INK, paint, piece, eyesFace, oval, circ, rect, path, line, starPath,
} from "./artwork-kit.mjs";

function animalBody(mode, side, opts) {
  const fur = paint(mode, opts.fur);
  const belly = paint(mode, opts.belly || "#FFF8EE");
  const inner = `
    ${opts.behind ? opts.behind(mode) : ""}
    ${opts.body(fur)}
    ${opts.bellyPath ? path(opts.bellyPath, belly, 3.6) : ""}
    ${opts.details ? opts.details(mode, side) : ""}
    ${eyesFace(opts.fx ?? 180, opts.fy ?? 230, opts.fs ?? 1.1, mode, side)}
  `;
  return piece(opts.w || 360, opts.h || 500, `${opts.title} paper squishy, ${side}, ${mode}`, mode, side, inner);
}

export const animalDesigns = {
  cat: {
    title: "Cat", width: 360, height: 500,
    draw: (mode, side) => animalBody(mode, side, {
      title: "Cat", fur: "#F0C48A", belly: "#FFF4E4", fy: 248,
      behind: (m) => `${path("M 78 168 L 108 48 L 156 148 Z", paint(m, "#F0C48A"), 4.5)}${path("M 282 168 L 252 48 L 204 148 Z", paint(m, "#F0C48A"), 4.5)}${path("M 96 148 L 112 78 L 140 140 Z", paint(m, "#F4A8A0"), 2.6)}${path("M 264 148 L 248 78 L 220 140 Z", paint(m, "#F4A8A0"), 2.6)}`,
      body: (fur) => oval(180, 280, 128, 150, fur, 5),
      bellyPath: "M 118 300 Q 180 360 242 300 Q 180 400 118 300 Z",
      details: (m) => `${line("M 78 250 L 28 236", 3)}${line("M 78 268 L 24 268", 3)}${line("M 282 250 L 332 236", 3)}${line("M 282 268 L 336 268", 3)}${path("M 268 360 Q 330 340 318 400 Q 300 430 268 400", paint(m, "#F0C48A"), 4)}`,
    }),
  },
  panda: {
    title: "Panda", width: 360, height: 500,
    draw: (mode, side) => animalBody(mode, side, {
      title: "Panda", fur: "#FFFBFF", belly: "#F4F0EA", fy: 250,
      behind: (m) => `${circ(92, 128, 42, paint(m, "#2A241C"), 4.5)}${circ(268, 128, 42, paint(m, "#2A241C"), 4.5)}`,
      body: (fur) => oval(180, 286, 132, 154, fur, 5),
      details: (m, s) => s === "front"
        ? `${oval(132, 228, 28, 34, paint(m, "#2A241C"), 3)}${oval(228, 228, 28, 34, paint(m, "#2A241C"), 3)}`
        : `${oval(180, 250, 36, 28, paint(m, "#2A241C"), 3)}`,
    }),
  },
  bunny: {
    title: "Bunny", width: 360, height: 500,
    draw: (mode, side) => animalBody(mode, side, {
      title: "Bunny", fur: "#F7E7E0", belly: "#FFF8F4", fy: 268,
      behind: (m) => `${oval(128, 100, 26, 96, paint(m, "#F7E7E0"), 4.5)}${oval(232, 100, 26, 96, paint(m, "#F7E7E0"), 4.5)}${oval(128, 112, 12, 68, paint(m, "#F4A8A0"), 2.6)}${oval(232, 112, 12, 68, paint(m, "#F4A8A0"), 2.6)}`,
      body: (fur) => oval(180, 300, 124, 148, fur, 5),
      bellyPath: "M 122 318 Q 180 378 238 318 Q 180 412 122 318 Z",
    }),
  },
  "shiba-inu": {
    title: "Shiba Inu", width: 360, height: 500,
    draw: (mode, side) => animalBody(mode, side, {
      title: "Shiba Inu", fur: "#E0A050", belly: "#F7E7C6", fy: 250,
      behind: (m) => `${path("M 78 176 L 102 62 L 158 156 Z", paint(m, "#E0A050"), 4.5)}${path("M 282 176 L 258 62 L 202 156 Z", paint(m, "#E0A050"), 4.5)}`,
      body: (fur) => oval(180, 286, 128, 150, fur, 5),
      bellyPath: "M 120 300 Q 180 368 240 300 Q 180 400 120 300 Z",
      details: (m) => `${oval(180, 278, 42, 28, paint(m, "#F7E7C6"), 3)}${path("M 250 360 Q 330 300 300 400", paint(m, "#E0A050"), 4)}`,
    }),
  },
  corgi: {
    title: "Corgi", width: 420, height: 400,
    draw: (mode, side) => animalBody(mode, side, {
      title: "Corgi", w: 420, h: 400, fur: "#E0A050", belly: "#FFF4E4", fx: 210, fy: 200, fs: 1.05,
      behind: (m) => `${path("M 92 148 L 118 42 L 176 132 Z", paint(m, "#E0A050"), 4.5)}${path("M 328 148 L 302 42 L 244 132 Z", paint(m, "#E0A050"), 4.5)}`,
      body: (fur) => oval(210, 230, 150, 120, fur, 5),
      bellyPath: "M 140 250 Q 210 310 280 250 Q 210 330 140 250 Z",
      details: (m) => `${oval(210, 228, 38, 24, paint(m, "#FFF4E4"), 3)}`,
    }),
  },
  hamster: {
    title: "Hamster", width: 360, height: 500,
    draw: (mode, side) => animalBody(mode, side, {
      title: "Hamster", fur: "#E8B86A", belly: "#FFF4E4", fy: 250,
      behind: (m) => `${circ(108, 148, 28, paint(m, "#E8B86A"), 4)}${circ(252, 148, 28, paint(m, "#E8B86A"), 4)}`,
      body: (fur) => oval(180, 286, 130, 148, fur, 5),
      details: (m) => `${oval(112, 268, 28, 22, paint(m, "#F4A8A0"), 3)}${oval(248, 268, 28, 22, paint(m, "#F4A8A0"), 3)}`,
    }),
  },
  capybara: {
    title: "Capybara", width: 420, height: 400,
    draw: (mode, side) => animalBody(mode, side, {
      title: "Capybara", w: 420, h: 400, fur: "#C4926A", belly: "#E8C9A0", fx: 210, fy: 196,
      behind: (m) => `${oval(118, 128, 22, 18, paint(m, "#C4926A"), 3.4)}${oval(302, 128, 22, 18, paint(m, "#C4926A"), 3.4)}`,
      body: (fur) => oval(210, 230, 156, 118, fur, 5),
      details: (m) => `${oval(210, 236, 48, 28, paint(m, "#A67850"), 3.2)}${circ(196, 232, 4, INK, 0)}${circ(224, 232, 4, INK, 0)}`,
    }),
  },
  penguin: {
    title: "Penguin", width: 360, height: 500,
    draw: (mode, side) => {
      const body = paint(mode, "#2A3A4A");
      const belly = paint(mode, "#FFFBFF");
      const beak = paint(mode, "#E8B84A");
      const feet = paint(mode, "#E8B84A");
      const inner = `
        ${oval(180, 270, 118, 168, body, 5)}
        ${oval(180, 300, 72, 112, belly, 4)}
        ${path("M 62 250 Q 28 280 62 330", body, 4.5)}
        ${path("M 298 250 Q 332 280 298 330", body, 4.5)}
        ${path("M 156 248 L 180 268 L 204 248 Z", beak, 3)}
        ${oval(148, 448, 28, 14, feet, 3.2)}
        ${oval(212, 448, 28, 14, feet, 3.2)}
        ${eyesFace(180, 214, 1.08, mode, side)}
      `;
      return piece(360, 500, `Penguin paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  frog: {
    title: "Frog", width: 360, height: 500,
    draw: (mode, side) => {
      const skin = paint(mode, "#6FBF6A");
      const belly = paint(mode, "#D8F0C4");
      const inner = `
        ${circ(112, 148, 42, skin, 4.5)}
        ${circ(248, 148, 42, skin, 4.5)}
        ${oval(180, 286, 138, 140, skin, 5)}
        ${oval(180, 320, 78, 72, belly, 3.6)}
        ${eyesFace(180, 250, 1.1, mode, side)}
      `;
      return piece(360, 500, `Frog paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  bear: {
    title: "Bear", width: 360, height: 500,
    draw: (mode, side) => animalBody(mode, side, {
      title: "Bear", fur: "#C4844A", belly: "#F3E0C8", fy: 250,
      behind: (m) => `${circ(100, 132, 40, paint(m, "#C4844A"), 4.5)}${circ(260, 132, 40, paint(m, "#C4844A"), 4.5)}${circ(100, 132, 20, paint(m, "#E8C9A0"), 3)}${circ(260, 132, 20, paint(m, "#E8C9A0"), 3)}`,
      body: (fur) => oval(180, 286, 132, 154, fur, 5),
      bellyPath: "M 120 310 Q 180 378 240 310 Q 180 412 120 310 Z",
      details: (m) => oval(180, 278, 36, 24, paint(m, "#E8C9A0"), 3),
    }),
  },
  fox: {
    title: "Fox", width: 360, height: 500,
    draw: (mode, side) => animalBody(mode, side, {
      title: "Fox", fur: "#E07030", belly: "#FFF4E4", fy: 248,
      behind: (m) => `${path("M 70 176 L 96 48 L 160 150 Z", paint(m, "#E07030"), 4.5)}${path("M 290 176 L 264 48 L 200 150 Z", paint(m, "#E07030"), 4.5)}${path("M 92 150 L 104 84 L 140 142 Z", paint(m, "#2A241C"), 2.4)}${path("M 268 150 L 256 84 L 220 142 Z", paint(m, "#2A241C"), 2.4)}`,
      body: (fur) => oval(180, 286, 126, 150, fur, 5),
      bellyPath: "M 124 300 Q 180 370 236 300 Q 180 404 124 300 Z",
      details: (m) => path("M 250 350 Q 340 300 310 420 Q 270 400 250 350 Z", paint(m, "#E07030"), 4),
    }),
  },
  koala: {
    title: "Koala", width: 360, height: 500,
    draw: (mode, side) => animalBody(mode, side, {
      title: "Koala", fur: "#B7C0C8", belly: "#E8EEF2", fy: 250,
      behind: (m) => `${circ(88, 150, 52, paint(m, "#B7C0C8"), 4.5)}${circ(272, 150, 52, paint(m, "#B7C0C8"), 4.5)}${circ(88, 150, 28, paint(m, "#F4A8A0"), 3)}${circ(272, 150, 28, paint(m, "#F4A8A0"), 3)}`,
      body: (fur) => oval(180, 290, 128, 148, fur, 5),
      details: (m) => oval(180, 278, 28, 22, paint(m, "#2A241C"), 3),
    }),
  },
  axolotl: {
    title: "Axolotl", width: 420, height: 400,
    draw: (mode, side) => {
      const skin = paint(mode, "#F4A8C0");
      const gill = paint(mode, "#E24B7A");
      const inner = `
        ${path("M 92 150 C 40 110 28 150 70 168 C 24 176 36 214 78 206 C 30 230 58 262 96 236", gill, 4)}
        ${path("M 328 150 C 380 110 392 150 350 168 C 396 176 384 214 342 206 C 390 230 362 262 324 236", gill, 4)}
        ${oval(210, 220, 128, 112, skin, 5)}
        ${eyesFace(210, 214, 1.08, mode, side)}
      `;
      return piece(420, 400, `Axolotl paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  duck: {
    title: "Duck", width: 360, height: 500,
    draw: (mode, side) => {
      const body = paint(mode, "#F6E27A");
      const beak = paint(mode, "#E07030");
      const inner = `
        ${oval(180, 290, 124, 140, body, 5)}
        ${circ(180, 168, 78, body, 5)}
        ${path("M 180 176 L 248 196 L 180 214 Z", beak, 3.4)}
        ${eyesFace(168, 156, 1.05, mode, side)}
      `;
      return piece(360, 500, `Duck paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  chick: {
    title: "Chick", width: 360, height: 500,
    draw: (mode, side) => {
      const fluff = paint(mode, "#F6E27A");
      const beak = paint(mode, "#E07030");
      const inner = `
        ${circ(180, 270, 140, fluff, 5)}
        ${path("M 168 88 Q 180 48 196 88", fluff, 4)}
        ${path("M 180 250 L 214 264 L 180 276 Z", beak, 3)}
        ${eyesFace(180, 240, 1.1, mode, side)}
      `;
      return piece(360, 500, `Chick paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  otter: {
    title: "Otter", width: 360, height: 500,
    draw: (mode, side) => animalBody(mode, side, {
      title: "Otter", fur: "#8B5A3C", belly: "#E8C9A0", fy: 230,
      behind: (m) => `${circ(112, 128, 26, paint(m, "#8B5A3C"), 4)}${circ(248, 128, 26, paint(m, "#8B5A3C"), 4)}`,
      body: (fur) => oval(180, 280, 118, 168, fur, 5),
      bellyPath: "M 128 280 Q 180 360 232 280 Q 180 400 128 280 Z",
      details: (m) => oval(180, 258, 34, 22, paint(m, "#E8C9A0"), 3),
    }),
  },
  "red-panda": {
    title: "Red Panda", width: 360, height: 500,
    draw: (mode, side) => animalBody(mode, side, {
      title: "Red panda", fur: "#D4652F", belly: "#F7E7C6", fy: 248,
      behind: (m) => `${path("M 78 168 L 104 58 L 156 148 Z", paint(m, "#D4652F"), 4.5)}${path("M 282 168 L 256 58 L 204 148 Z", paint(m, "#D4652F"), 4.5)}`,
      body: (fur) => oval(180, 286, 128, 150, fur, 5),
      details: (m, s) => `${s === "front" ? `${oval(132, 236, 26, 22, paint(m, "#FFF4E4"), 3)}${oval(228, 236, 26, 22, paint(m, "#FFF4E4"), 3)}` : ""}${path("M 250 350 Q 340 280 300 430 Q 260 400 250 350 Z", paint(m, "#D4652F"), 4)}${line("M 286 330 L 318 348", 3)}${line("M 292 368 L 322 384", 3)}`,
    }),
  },
  sloth: {
    title: "Sloth", width: 360, height: 500,
    draw: (mode, side) => animalBody(mode, side, {
      title: "Sloth", fur: "#C4B49A", belly: "#EFE4D0", fy: 240,
      body: (fur) => oval(180, 280, 128, 160, fur, 5),
      details: (m) => `${oval(132, 228, 34, 40, paint(m, "#8A7560"), 3.2)}${oval(228, 228, 34, 40, paint(m, "#8A7560"), 3.2)}${oval(180, 268, 28, 18, paint(m, "#EFE4D0"), 3)}${path("M 70 300 Q 40 340 78 380", paint(m, "#C4B49A"), 4)}${path("M 290 300 Q 320 340 282 380", paint(m, "#C4B49A"), 4)}`,
    }),
  },
  hedgehog: {
    title: "Hedgehog", width: 360, height: 500,
    draw: (mode, side) => {
      const spike = paint(mode, "#8B5A3C");
      const faceFill = paint(mode, "#F3E0C8");
      const inner = `
        ${path("M 48 300 L 78 168 L 108 250 L 132 120 L 162 230 L 180 78 L 198 230 L 228 120 L 252 250 L 282 168 L 312 300 Q 180 250 48 300 Z", spike, 4.5)}
        ${oval(180, 330, 120, 100, faceFill, 5)}
        ${eyesFace(180, 320, 1.08, mode, side)}
      `;
      return piece(360, 500, `Hedgehog paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
  unicorn: {
    title: "Unicorn", width: 360, height: 500,
    draw: (mode, side) => {
      const coat = paint(mode, "#F7F0FF");
      const mane = paint(mode, "#F4A0B4");
      const horn = paint(mode, "#E8B84A");
      const inner = `
        ${path("M 180 28 L 198 128 L 162 128 Z", horn, 4)}
        ${path("M 78 176 L 108 70 L 156 156 Z", coat, 4.5)}
        ${path("M 250 150 Q 310 90 292 180 Q 330 160 300 220", mane, 4)}
        ${oval(180, 286, 124, 150, coat, 5)}
        ${eyesFace(180, 250, 1.1, mode, side)}
      `;
      return piece(360, 500, `Unicorn paper squishy, ${side}, ${mode}`, mode, side, inner);
    },
  },
};
