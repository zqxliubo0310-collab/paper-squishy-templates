import {
  type Design,
  type EyeId,
  type FillId,
  type MouthId,
  type PatternId,
  type Rarity,
  type ShapeId,
  type Spring,
  type StickerId,
  COMBO_WINDOW_MS,
  FILLS,
  LABEL_MAX,
  RARITY_LABELS,
  clampLabel,
  comboFromGap,
  darken,
  defaultDesign,
  fillById,
  lighten,
  mixHex,
  rollBlindBox,
  stepSpring,
  toggleSticker,
} from "./squishy-maker-model";

export type { Design };

const TAU = Math.PI * 2;

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  kind: "heart" | "spark" | "confetti";
  size: number;
  color: string;
  spin: number;
};

type Expression = {
  eyes: EyeId;
  mouth: MouthId;
  blush: boolean;
  squint: number;
};

function layoutBox(w: number, h: number, padRatio = 0.1) {
  const pad = Math.min(w, h) * padRatio;
  const size = Math.min(w, h) - pad * 2;
  return { x: (w - size) / 2, y: (h - size) / 2 + size * 0.02, size };
}

function roundRectPath(
  ctx: CanvasRenderingContext2D | Path2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function starPath(
  ctx: CanvasRenderingContext2D | Path2D,
  cx: number,
  cy: number,
  r: number,
  points = 5,
  inner = 0.4,
) {
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? r : r * inner;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function heartPath(
  ctx: CanvasRenderingContext2D | Path2D,
  cx: number,
  cy: number,
  s: number,
) {
  ctx.moveTo(cx, cy + s * 0.35);
  ctx.bezierCurveTo(cx, cy + s * 0.08, cx - s * 0.55, cy - s * 0.02, cx - s * 0.55, cy - s * 0.28);
  ctx.bezierCurveTo(cx - s * 0.55, cy - s * 0.52, cx, cy - s * 0.48, cx, cy - s * 0.22);
  ctx.bezierCurveTo(cx, cy - s * 0.48, cx + s * 0.55, cy - s * 0.52, cx + s * 0.55, cy - s * 0.28);
  ctx.bezierCurveTo(cx + s * 0.55, cy - s * 0.02, cx, cy + s * 0.08, cx, cy + s * 0.35);
  ctx.closePath();
}

function shapePath(shape: ShapeId): Path2D {
  const p = new Path2D();
  switch (shape) {
    case "butter":
      roundRectPath(p, 0.1, 0.36, 0.8, 0.3, 0.09);
      break;
    case "boba": {
      p.moveTo(0.3, 0.4);
      p.lineTo(0.24, 0.78);
      p.quadraticCurveTo(0.5, 0.92, 0.76, 0.78);
      p.lineTo(0.7, 0.4);
      p.closePath();
      p.moveTo(0.28, 0.4);
      p.ellipse(0.5, 0.38, 0.24, 0.09, 0, Math.PI, 0, true);
      p.ellipse(0.5, 0.38, 0.24, 0.09, 0, 0, Math.PI, true);
      p.closePath();
      roundRectPath(p, 0.58, 0.1, 0.055, 0.3, 0.028);
      break;
    }
    case "milk": {
      p.moveTo(0.28, 0.38);
      p.lineTo(0.28, 0.22);
      p.lineTo(0.5, 0.1);
      p.lineTo(0.72, 0.22);
      p.lineTo(0.72, 0.38);
      p.lineTo(0.72, 0.86);
      p.quadraticCurveTo(0.5, 0.92, 0.28, 0.86);
      p.closePath();
      break;
    }
    case "toast": {
      p.moveTo(0.18, 0.44);
      p.bezierCurveTo(0.18, 0.2, 0.36, 0.12, 0.5, 0.3);
      p.bezierCurveTo(0.64, 0.12, 0.82, 0.2, 0.82, 0.44);
      p.lineTo(0.82, 0.8);
      p.quadraticCurveTo(0.5, 0.9, 0.18, 0.8);
      p.closePath();
      break;
    }
    case "catbun": {
      p.moveTo(0.18, 0.58);
      p.bezierCurveTo(0.12, 0.32, 0.16, 0.1, 0.32, 0.16);
      p.quadraticCurveTo(0.4, 0.28, 0.43, 0.34);
      p.quadraticCurveTo(0.5, 0.26, 0.57, 0.34);
      p.quadraticCurveTo(0.6, 0.28, 0.68, 0.16);
      p.bezierCurveTo(0.84, 0.1, 0.88, 0.32, 0.82, 0.58);
      p.bezierCurveTo(0.86, 0.9, 0.14, 0.9, 0.18, 0.58);
      p.closePath();
      break;
    }
    case "heart":
      heartPath(p, 0.5, 0.46, 0.46);
      break;
    case "star":
      starPath(p, 0.5, 0.52, 0.4, 5, 0.42);
      break;
    case "cloud": {
      p.moveTo(0.16, 0.64);
      p.bezierCurveTo(0.08, 0.64, 0.08, 0.42, 0.26, 0.42);
      p.bezierCurveTo(0.28, 0.26, 0.48, 0.24, 0.54, 0.4);
      p.bezierCurveTo(0.62, 0.28, 0.84, 0.32, 0.82, 0.5);
      p.bezierCurveTo(0.96, 0.5, 0.96, 0.74, 0.78, 0.74);
      p.lineTo(0.24, 0.74);
      p.bezierCurveTo(0.1, 0.74, 0.08, 0.64, 0.16, 0.64);
      p.closePath();
      break;
    }
  }
  return p;
}

function faceAnchor(shape: ShapeId): { x: number; y: number; scale: number } {
  switch (shape) {
    case "butter":
      return { x: 0.5, y: 0.51, scale: 0.78 };
    case "boba":
      return { x: 0.5, y: 0.6, scale: 0.72 };
    case "milk":
      return { x: 0.5, y: 0.58, scale: 0.72 };
    case "toast":
      return { x: 0.5, y: 0.56, scale: 0.78 };
    case "catbun":
      return { x: 0.5, y: 0.6, scale: 0.86 };
    case "heart":
      return { x: 0.5, y: 0.44, scale: 0.7 };
    case "star":
      return { x: 0.5, y: 0.54, scale: 0.7 };
    case "cloud":
      return { x: 0.5, y: 0.56, scale: 0.78 };
  }
}

function stickerSlots(shape: ShapeId): { x: number; y: number; s: number }[] {
  switch (shape) {
    case "butter":
      return [
        { x: 0.2, y: 0.42, s: 0.07 },
        { x: 0.8, y: 0.42, s: 0.07 },
        { x: 0.22, y: 0.6, s: 0.065 },
        { x: 0.78, y: 0.6, s: 0.065 },
      ];
    case "boba":
      return [
        { x: 0.34, y: 0.5, s: 0.07 },
        { x: 0.66, y: 0.5, s: 0.07 },
        { x: 0.38, y: 0.74, s: 0.06 },
        { x: 0.62, y: 0.74, s: 0.06 },
      ];
    case "milk":
      return [
        { x: 0.38, y: 0.3, s: 0.07 },
        { x: 0.62, y: 0.3, s: 0.07 },
        { x: 0.36, y: 0.78, s: 0.065 },
        { x: 0.64, y: 0.78, s: 0.065 },
      ];
    case "toast":
      return [
        { x: 0.28, y: 0.36, s: 0.07 },
        { x: 0.72, y: 0.36, s: 0.07 },
        { x: 0.28, y: 0.74, s: 0.065 },
        { x: 0.72, y: 0.74, s: 0.065 },
      ];
    case "catbun":
      return [
        { x: 0.28, y: 0.28, s: 0.07 },
        { x: 0.72, y: 0.28, s: 0.07 },
        { x: 0.26, y: 0.72, s: 0.065 },
        { x: 0.74, y: 0.72, s: 0.065 },
      ];
    case "heart":
      return [
        { x: 0.32, y: 0.32, s: 0.07 },
        { x: 0.68, y: 0.32, s: 0.07 },
        { x: 0.28, y: 0.58, s: 0.06 },
        { x: 0.72, y: 0.58, s: 0.06 },
      ];
    case "star":
      return [
        { x: 0.5, y: 0.22, s: 0.07 },
        { x: 0.22, y: 0.42, s: 0.065 },
        { x: 0.78, y: 0.42, s: 0.065 },
        { x: 0.5, y: 0.78, s: 0.06 },
      ];
    case "cloud":
      return [
        { x: 0.22, y: 0.48, s: 0.07 },
        { x: 0.78, y: 0.48, s: 0.07 },
        { x: 0.34, y: 0.72, s: 0.06 },
        { x: 0.66, y: 0.72, s: 0.06 },
      ];
  }
}

function drawShapeDetails(
  ctx: CanvasRenderingContext2D,
  shape: ShapeId,
  base: string,
) {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const ink = darken(base, 0.28);
  ctx.strokeStyle = mixHex(ink, base, 0.45);
  ctx.fillStyle = mixHex(base, "#fffaf3", 0.35);

  if (shape === "butter") {
    ctx.lineWidth = 0.012;
    ctx.beginPath();
    ctx.moveTo(0.18, 0.36);
    ctx.lineTo(0.18, 0.66);
    ctx.moveTo(0.82, 0.36);
    ctx.lineTo(0.82, 0.66);
    ctx.stroke();
    ctx.beginPath();
    ctx.strokeStyle = mixHex(ink, base, 0.7);
    ctx.lineWidth = 0.008;
    ctx.moveTo(0.22, 0.48);
    ctx.lineTo(0.78, 0.48);
    ctx.stroke();
  } else if (shape === "boba") {
    ctx.fillStyle = mixHex(base, "#5a3a2a", 0.55);
    for (const [x, y] of [
      [0.4, 0.72],
      [0.5, 0.78],
      [0.6, 0.72],
      [0.45, 0.8],
      [0.55, 0.8],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, 0.028, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = mixHex(base, "#fff", 0.55);
    ctx.beginPath();
    ctx.ellipse(0.5, 0.38, 0.2, 0.05, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = mixHex("#f2e2c4", base, 0.2);
    ctx.beginPath();
    roundRectPath(ctx, 0.58, 0.1, 0.055, 0.3, 0.028);
    ctx.fill();
  } else if (shape === "milk") {
    ctx.strokeStyle = mixHex(ink, base, 0.5);
    ctx.lineWidth = 0.012;
    ctx.beginPath();
    ctx.moveTo(0.28, 0.38);
    ctx.lineTo(0.72, 0.38);
    ctx.moveTo(0.5, 0.1);
    ctx.lineTo(0.5, 0.38);
    ctx.stroke();
    ctx.fillStyle = mixHex(base, "#fffaf3", 0.5);
    ctx.beginPath();
    roundRectPath(ctx, 0.34, 0.44, 0.32, 0.16, 0.03);
    ctx.fill();
  } else if (shape === "toast") {
    ctx.strokeStyle = mixHex("#c48a4a", base, 0.35);
    ctx.lineWidth = 0.045;
    ctx.stroke(shapePath("toast"));
  } else if (shape === "catbun") {
    ctx.fillStyle = mixHex(base, "#f4b4c4", 0.45);
    ctx.beginPath();
    ctx.ellipse(0.31, 0.26, 0.06, 0.08, -0.35, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0.69, 0.26, 0.06, 0.08, 0.35, 0, TAU);
    ctx.fill();
  } else if (shape === "star") {
    ctx.fillStyle = mixHex(base, "#fff", 0.28);
    ctx.beginPath();
    starPath(ctx, 0.5, 0.52, 0.22, 5, 0.42);
    ctx.fill();
  }
  ctx.restore();
}

function drawPattern(
  ctx: CanvasRenderingContext2D,
  pattern: PatternId,
  base: string,
) {
  if (pattern === "none") return;
  ctx.save();
  const ink = mixHex(darken(base, 0.18), "#fffaf3", 0.15);
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  if (pattern === "polka") {
    for (let y = 0.08; y < 0.95; y += 0.1) {
      for (let x = 0.08; x < 0.95; x += 0.1) {
        const ox = (Math.floor(y / 0.1) % 2) * 0.05;
        ctx.beginPath();
        ctx.arc(x + ox, y, 0.018, 0, TAU);
        ctx.fill();
      }
    }
  } else if (pattern === "gingham") {
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 0.046;
    for (let i = 0.08; i < 1; i += 0.1) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(1, i);
      ctx.stroke();
    }
  } else if (pattern === "stripes") {
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 0.045;
    ctx.rotate(-0.4);
    for (let i = -0.4; i < 1.4; i += 0.1) {
      ctx.beginPath();
      ctx.moveTo(i, -0.2);
      ctx.lineTo(i, 1.2);
      ctx.stroke();
    }
  } else if (pattern === "sparkles") {
    ctx.fillStyle = mixHex("#fffaf3", base, 0.15);
    for (let i = 0; i < 18; i++) {
      const x = 0.12 + ((i * 47) % 80) / 100;
      const y = 0.14 + ((i * 73) % 74) / 100;
      ctx.beginPath();
      starPath(ctx, x, y, 0.028, 4, 0.38);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: EyeId,
  squint: number,
  wink = false,
) {
  const k = 1 - squint * 0.72;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#2a241c";
  ctx.strokeStyle = "#2a241c";
  ctx.lineWidth = 0.018;
  ctx.lineCap = "round";
  if (wink || (kind === "wink" && x > 0.5)) {
    ctx.beginPath();
    ctx.moveTo(-0.035, 0);
    ctx.quadraticCurveTo(0, 0.028, 0.035, 0);
    ctx.stroke();
  } else if (kind === "sleepy" || squint > 0.7) {
    ctx.beginPath();
    ctx.moveTo(-0.038, 0);
    ctx.quadraticCurveTo(0, 0.022, 0.038, 0);
    ctx.stroke();
  } else if (kind === "star") {
    ctx.beginPath();
    starPath(ctx, 0, 0, 0.038 * (0.7 + k * 0.3), 4, 0.42);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.032, 0.038 * k, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(-0.01, -0.012, 0.011, 0, TAU);
    ctx.fill();
    if (kind === "sparkle") {
      ctx.fillStyle = "#2a241c";
      ctx.beginPath();
      starPath(ctx, 0.02, 0.016, 0.014, 4, 0.4);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawMouth(ctx: CanvasRenderingContext2D, kind: MouthId, squint: number) {
  ctx.save();
  ctx.translate(0, 0.07);
  ctx.strokeStyle = "#2a241c";
  ctx.fillStyle = "#2a241c";
  ctx.lineWidth = 0.018;
  ctx.lineCap = "round";
  const open = kind === "open" || squint > 0.55;
  if (kind === "surprised" || (squint > 0.75 && kind !== "cat")) {
    ctx.beginPath();
    ctx.ellipse(0, 0.01, 0.028, 0.034, 0, 0, TAU);
    ctx.stroke();
  } else if (kind === "cat") {
    ctx.beginPath();
    ctx.moveTo(-0.04, 0);
    ctx.quadraticCurveTo(-0.018, 0.028, 0, 0);
    ctx.quadraticCurveTo(0.018, 0.028, 0.04, 0);
    ctx.stroke();
  } else if (kind === "tiny") {
    ctx.beginPath();
    ctx.moveTo(-0.018, 0.004);
    ctx.lineTo(0.018, 0.004);
    ctx.stroke();
  } else if (open) {
    ctx.fillStyle = "#c45a5a";
    ctx.beginPath();
    ctx.ellipse(0, 0.012, 0.046, 0.032, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, -0.01, 0.048, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFace(ctx: CanvasRenderingContext2D, design: Design, expr: Expression) {
  const a = faceAnchor(design.shape);
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.scale(a.scale, a.scale);
  if (expr.blush) {
    ctx.fillStyle = "rgba(236, 122, 146, 0.38)";
    ctx.beginPath();
    ctx.ellipse(-0.12, 0.04, 0.046, 0.022, 0, 0, TAU);
    ctx.ellipse(0.12, 0.04, 0.046, 0.022, 0, 0, TAU);
    ctx.fill();
  }
  drawEye(ctx, -0.075, -0.02, expr.eyes, expr.squint, false);
  drawEye(ctx, 0.075, -0.02, expr.eyes, expr.squint, expr.eyes === "wink");
  drawMouth(ctx, expr.mouth, expr.squint);
  ctx.restore();
}

function drawSticker(ctx: CanvasRenderingContext2D, id: StickerId, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  if (id === "star") {
    ctx.fillStyle = "#f4d46a";
    ctx.strokeStyle = "#c4923a";
    ctx.lineWidth = 0.008;
    ctx.beginPath();
    starPath(ctx, 0, 0, s, 5, 0.42);
    ctx.fill();
    ctx.stroke();
  } else if (id === "heart") {
    ctx.fillStyle = "#e86b86";
    ctx.beginPath();
    heartPath(ctx, 0, 0, s * 1.1);
    ctx.fill();
  } else if (id === "pearl") {
    const g = ctx.createRadialGradient(-s * 0.2, -s * 0.2, s * 0.1, 0, 0, s);
    g.addColorStop(0, "#6b3d2a");
    g.addColorStop(1, "#2a1610");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.72, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.arc(-s * 0.2, -s * 0.22, s * 0.18, 0, TAU);
    ctx.fill();
  } else if (id === "berry") {
    ctx.fillStyle = "#e45a6a";
    ctx.beginPath();
    ctx.moveTo(0, s * 0.85);
    ctx.bezierCurveTo(-s, s * 0.2, -s * 0.6, -s * 0.4, 0, -s * 0.15);
    ctx.bezierCurveTo(s * 0.6, -s * 0.4, s, s * 0.2, 0, s * 0.85);
    ctx.fill();
    ctx.fillStyle = "#5aa05a";
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.15);
    ctx.quadraticCurveTo(-s * 0.4, -s * 0.7, 0, -s * 0.55);
    ctx.quadraticCurveTo(s * 0.4, -s * 0.7, 0, -s * 0.15);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.arc(-s * 0.18, s * 0.1, s * 0.08, 0, TAU);
    ctx.arc(s * 0.16, s * 0.28, s * 0.07, 0, TAU);
    ctx.fill();
  } else if (id === "crown") {
    ctx.fillStyle = "#f4d46a";
    ctx.strokeStyle = "#c4923a";
    ctx.lineWidth = 0.01;
    ctx.beginPath();
    ctx.moveTo(-s, s * 0.45);
    ctx.lineTo(-s, -s * 0.1);
    ctx.lineTo(-s * 0.45, s * 0.15);
    ctx.lineTo(0, -s * 0.55);
    ctx.lineTo(s * 0.45, s * 0.15);
    ctx.lineTo(s, -s * 0.1);
    ctx.lineTo(s, s * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (id === "bow") {
    ctx.fillStyle = "#e86b86";
    ctx.beginPath();
    ctx.ellipse(-s * 0.55, 0, s * 0.5, s * 0.38, -0.3, 0, TAU);
    ctx.ellipse(s * 0.55, 0, s * 0.5, s * 0.38, 0.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#d45672";
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.28, s * 0.28, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function tapeSheen(
  ctx: CanvasRenderingContext2D,
  path: Path2D,
  t: number,
  squish: number,
) {
  ctx.save();
  ctx.clip(path);
  const x = -0.2 + ((t * 0.08 + squish * 0.35) % 1.4);
  const g = ctx.createLinearGradient(x, 0, x + 0.45, 1);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.4, "rgba(255,255,255,0.04)");
  g.addColorStop(0.5, "rgba(255,255,255,0.38)");
  g.addColorStop(0.62, "rgba(255,255,255,0.08)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(-0.1, -0.1, 1.2, 1.2);
  ctx.restore();
}

function paperEdge(ctx: CanvasRenderingContext2D, path: Path2D, base: string) {
  ctx.save();
  ctx.strokeStyle = mixHex(darken(base, 0.42), "#2a241c", 0.25);
  ctx.lineWidth = 0.018;
  ctx.lineJoin = "round";
  ctx.stroke(path);
  ctx.strokeStyle = mixHex(base, "#fffaf3", 0.4);
  ctx.lineWidth = 0.007;
  ctx.setLineDash([0.018, 0.016]);
  ctx.stroke(path);
  ctx.restore();
}

function fillBody(ctx: CanvasRenderingContext2D, path: Path2D, fillId: FillId) {
  const fill = fillById(fillId);
  ctx.save();
  ctx.clip(path);
  if (fill.kind === "gradient") {
    const g = ctx.createLinearGradient(0.2, 0.15, 0.8, 0.9);
    g.addColorStop(0, fill.colors[0]);
    g.addColorStop(1, fill.colors[1]);
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = fill.colors[0];
  }
  ctx.fillRect(0, 0, 1, 1);
  ctx.restore();
}

export function drawSquishy(
  ctx: CanvasRenderingContext2D,
  design: Design,
  opts: {
    width: number;
    height: number;
    squish?: number;
    pressX?: number;
    pressY?: number;
    expression?: Expression;
    time?: number;
    shadow?: boolean;
    showFace?: boolean;
    showStickers?: boolean;
    showLabel?: boolean;
    background?: string | null;
    padRatio?: number;
  },
) {
  const {
    width: w,
    height: h,
    squish = 0,
    pressX = 0.5,
    pressY = 0.5,
    time = 0,
    shadow = true,
    showFace = true,
    showStickers = true,
    showLabel = true,
    background = "#faf6ef",
    padRatio = 0.1,
  } = opts;
  const expr = opts.expression ?? {
    eyes: design.eyes,
    mouth: design.mouth,
    blush: design.blush,
    squint: Math.min(1, squish * 1.15),
  };

  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.clearRect(0, 0, w, h);
  }

  const box = layoutBox(w, h, padRatio);
  const path = shapePath(design.shape);
  const fill = fillById(design.fill);
  const base = fill.colors[0];
  const sx = 1 + squish * 0.16;
  const sy = 1 - squish * 0.26;
  const ox = box.x + box.size * pressX;
  const oy = box.y + box.size * pressY;

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(sx, sy);
  ctx.translate(-ox, -oy);
  ctx.translate(box.x, box.y);
  ctx.scale(box.size, box.size);

  if (shadow) {
    ctx.save();
    ctx.fillStyle = `rgba(42,36,28,${0.12 + squish * 0.1})`;
    ctx.translate(0.02, 0.06 + squish * 0.04);
    ctx.scale(1.02, 0.92);
    ctx.fill(path);
    ctx.restore();
  }

  fillBody(ctx, path, design.fill);
  ctx.save();
  ctx.clip(path);
  drawPattern(ctx, design.pattern, base);
  drawShapeDetails(ctx, design.shape, base);
  ctx.restore();
  tapeSheen(ctx, path, time, squish);
  paperEdge(ctx, path, base);
  if (showFace) drawFace(ctx, design, expr);
  if (showStickers) {
    design.stickers.forEach((id, i) => {
      const slot = stickerSlots(design.shape)[i];
      if (slot) drawSticker(ctx, id, slot.x, slot.y, slot.s);
    });
  }
  if (showLabel && design.label.trim()) {
    const text = design.label.trim();
    ctx.save();
    ctx.font = "700 0.055px 'Avenir Next', 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const width = Math.min(0.62, Math.max(0.28, text.length * 0.038 + 0.1));
    const ly = design.shape === "butter" ? 0.72 : 0.86;
    ctx.fillStyle = "rgba(255,250,243,0.92)";
    ctx.strokeStyle = mixHex(base, "#2a241c", 0.35);
    ctx.lineWidth = 0.008;
    roundRectPath(ctx, 0.5 - width / 2, ly - 0.045, width, 0.09, 0.04);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2a241c";
    ctx.fillText(text, 0.5, ly + 0.002);
    ctx.restore();
  }
  ctx.restore();
}

function drawParticle(ctx: CanvasRenderingContext2D, p: Particle) {
  const a = Math.max(0, p.life / p.max);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.spin);
  if (p.kind === "heart") {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    heartPath(ctx, 0, 0, p.size);
    ctx.fill();
  } else if (p.kind === "spark") {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    starPath(ctx, 0, 0, p.size, 4, 0.38);
    ctx.fill();
  } else {
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size * 0.4, -p.size, p.size * 0.8, p.size * 2);
  }
  ctx.restore();
}

function spawnBurst(
  particles: Particle[],
  x: number,
  y: number,
  n: number,
  kind: Particle["kind"],
  canvasSize: number,
) {
  const colors = ["#e86b86", "#f4d46a", "#a8d4f0", "#c9b8e8", "#a8e0c8", "#f5b89a"];
  const unit = canvasSize || 640;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU;
    const sp = unit * (0.12 + Math.random() * 0.28);
    particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - unit * 0.08,
      life: 0.7 + Math.random() * 0.5,
      max: 0.7 + Math.random() * 0.5,
      kind,
      size: unit * (kind === "confetti" ? 0.01 : 0.016) * (0.7 + Math.random() * 0.6),
      color: colors[i % colors.length],
      spin: Math.random() * TAU,
    });
  }
}

function createAudio() {
  let ctx: AudioContext | null = null;
  const ensure = () => {
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  };
  const crinkle = () => {
    const ac = ensure();
    const now = ac.currentTime;
    const buffer = ac.createBuffer(1, ac.sampleRate * 0.16, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 1.4;
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1900;
    filter.Q.value = 0.9;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(now);
  };
  const pop = (combo: number) => {
    const ac = ensure();
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    const start = 160 + Math.min(80, combo * 8);
    osc.frequency.setValueAtTime(start, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.18);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    osc.connect(gain).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  };
  return {
    play(combo: number) {
      crinkle();
      pop(combo);
    },
  };
}

function renderPrintSheet(design: Design, paper: "a4" | "letter", lang: "en" | "ko"): HTMLCanvasElement {
  const a4 = paper === "a4";
  const canvas = document.createElement("canvas");
  canvas.width = a4 ? 1240 : 1275;
  canvas.height = a4 ? 1754 : 1650;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.fillStyle = "#fffaf3";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#2a241c";
  ctx.font = "700 42px 'Avenir Next', 'Segoe UI', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(lang === "ko" ? "나만의 스퀴시 도안" : "My custom paper squishy", 72, 88);
  ctx.font = "400 22px 'Avenir Next', 'Segoe UI', sans-serif";
  ctx.fillStyle = "#6d6358";
  const how = lang === "ko"
    ? "실선을 따라 오리고, 가장자리에 테이프를 붙인 뒤 느슨하게 채워 주세요. 100% / 실제 크기로 인쇄하세요."
    : "Cut on the solid outline, tape the edges, stuff loosely. Print at 100% / Actual size.";
  wrapText(ctx, how, 72, 128, canvas.width - 144, 30);

  const cellW = (canvas.width - 180) / 2;
  const cellY = 210;
  const cellH = cellW * 1.05;
  const labels = lang === "ko" ? ["앞면", "뒷면"] : ["Front", "Back"];
  for (let i = 0; i < 2; i++) {
    const x = 72 + i * (cellW + 36);
    ctx.fillStyle = "#faf6ef";
    ctx.strokeStyle = "#e4d5c1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    roundRectPath(ctx, x, cellY, cellW, cellH, 28);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 8, cellY + 8, cellW - 16, cellH - 16);
    ctx.clip();
    ctx.translate(x, cellY);
    drawSquishy(ctx, design, {
      width: cellW,
      height: cellH,
      background: null,
      showFace: i === 0,
      showStickers: i === 0,
      showLabel: i === 0,
      shadow: false,
    });
    ctx.restore();
    ctx.fillStyle = "#6d6358";
    ctx.font = "600 20px 'Avenir Next', 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(labels[i], x + cellW / 2, cellY + cellH + 36);
  }

  const stepsY = cellY + cellH + 80;
  ctx.textAlign = "left";
  ctx.fillStyle = "#2a241c";
  ctx.font = "700 22px 'Avenir Next', 'Segoe UI', sans-serif";
  ctx.fillText(lang === "ko" ? "만드는 방법" : "Fold-and-tape", 72, stepsY);
  ctx.font = "400 20px 'Avenir Next', 'Segoe UI', sans-serif";
  ctx.fillStyle = "#6d6358";
  const steps = lang === "ko"
    ? [
      "1. 앞면과 뒷면을 실선 따라 오려요.",
      "2. 인쇄면 위에 투명 테이프를 붙여 코팅해요.",
      "3. 그림이 바깥으로 오게 맞추고 가장자리를 테이프로 붙이되, 틈을 남겨 두세요.",
      "4. 티슈나 솜을 느슨하게 넣고 틈을 막아요.",
    ]
    : [
      "1. Cut out the front and back on the solid outline.",
      "2. Cover the printed side with clear packing tape.",
      "3. Put pictures facing out, tape the edges, and leave a stuffing gap.",
      "4. Stuff loosely with tissue or cotton, then seal.",
    ];
  steps.forEach((line, i) => ctx.fillText(line, 72, stepsY + 36 + i * 30));

  ctx.font = "500 16px 'Avenir Next', 'Segoe UI', sans-serif";
  ctx.fillText(
    lang === "ko"
      ? "Paper Squishy Templates · papersquishytemplates.com/squishy-maker/"
      : "Paper Squishy Templates · papersquishytemplates.com/squishy-maker/",
    72,
    canvas.height - 56,
  );
  ctx.textAlign = "right";
  ctx.fillText(paper === "a4" ? "A4" : "US Letter", canvas.width - 72, canvas.height - 56);
  return canvas;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  max: number,
  lh: number,
) {
  const words = text.split(" ");
  let line = "";
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > max) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lh;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}

function syncChoice(root: HTMLElement, key: string, value: string) {
  root.querySelectorAll(`[data-choice="${key}"]`).forEach((btn) => {
    const on = btn.getAttribute("data-value") === value;
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-pressed", String(on));
  });
}

function syncStickers(root: HTMLElement, stickers: StickerId[]) {
  root.querySelectorAll(`[data-choice="sticker"]`).forEach((btn) => {
    const id = btn.getAttribute("data-value") as StickerId;
    const on = stickers.includes(id);
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-pressed", String(on));
  });
}

export function mountSquishyMaker(root: HTMLElement): () => void {
  const canvas = root.querySelector("[data-maker-canvas]");
  if (!(canvas instanceof HTMLCanvasElement)) return () => {};
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const preview = root.dataset.preview === "true";
  const lang = root.dataset.lang === "ko" ? "ko" : "en";
  const design: Design = defaultDesign();
  if (preview) {
    design.shape = "catbun";
    design.fill = "peach";
    design.eyes = "round";
    design.mouth = "smile";
    design.blush = true;
  }
  const spring: Spring = { value: 0, velocity: 0 };
  let target = 0;
  let pressing = false;
  let px = 0.5;
  let py = 0.52;
  let count = 0;
  let combo = 0;
  let lastSquish = 0;
  let poke = 0;
  let soundOn = true;
  let audio: ReturnType<typeof createAudio> | null = null;
  const particles: Particle[] = [];
  let raf = 0;
  let last = performance.now();
  let running = true;
  let rarity: Rarity | null = null;

  const countEl = root.querySelector("[data-maker-count]");
  const comboEl = root.querySelector("[data-maker-combo]");
  const rarityEl = root.querySelector("[data-maker-rarity]");
  const soundBtn = root.querySelector("[data-maker-sound]");
  const labelInput = root.querySelector("[data-maker-label]");
  const blushBtn = root.querySelector("[data-maker-blush]");

  const resize = () => {
    const css = Math.min(canvas.clientWidth || (preview ? 280 : 520), preview ? 360 : 720);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = css * dpr;
    canvas.height = css * dpr;
  };

  const expression = (): Expression => {
    const squint = Math.min(1, spring.value * 1.2 + (poke > 0 ? 0.35 : 0));
    return {
      eyes: combo >= 8 ? "sparkle" : design.eyes,
      mouth: poke > 0 ? "surprised" : spring.value > 0.55 ? "open" : design.mouth,
      blush: design.blush || spring.value > 0.28 || combo >= 5,
      squint,
    };
  };

  const paint = (time: number) => {
    drawSquishy(ctx, design, {
      width: canvas.width,
      height: canvas.height,
      squish: Math.max(0, spring.value),
      pressX: px,
      pressY: py,
      expression: expression(),
      time: time / 1000,
      padRatio: preview ? 0.04 : 0.1,
    });
    for (const p of particles) drawParticle(ctx, p);
  };

  const tick = (now: number) => {
    if (!running) return;
    const dt = Math.min(0.032, (now - last) / 1000);
    last = now;
    if (preview && !pressing) {
      target = 0.08 + Math.sin(now / 900) * 0.05;
    }
    Object.assign(spring, stepSpring(spring, target, dt, {
      stiffness: pressing ? 320 : 160,
      damping: pressing ? 22 : 11,
    }));
    if (poke > 0) poke -= dt;
    for (const p of particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 90 * dt;
      p.spin += dt * 4;
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      if (particles[i].life <= 0) particles.splice(i, 1);
    }
    if (comboEl instanceof HTMLElement) {
      const live = now - lastSquish < COMBO_WINDOW_MS && combo > 1;
      comboEl.hidden = !live;
      if (live) comboEl.textContent = lang === "ko" ? `${combo} 콤보!` : `${combo} combo!`;
    }
    paint(now);
    raf = requestAnimationFrame(tick);
  };

  const point = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    px = (event.clientX - rect.left) / rect.width;
    py = (event.clientY - rect.top) / rect.height;
  };

  const squishAt = (event: PointerEvent) => {
    point(event);
    pressing = true;
    target = 0.92;
    poke = 0.22;
    const now = performance.now();
    combo = comboFromGap(lastSquish, now, combo);
    lastSquish = now;
    count += 1;
    if (countEl) countEl.textContent = String(count);
    const rect = canvas.getBoundingClientRect();
    spawnBurst(
      particles,
      ((event.clientX - rect.left) / rect.width) * canvas.width,
      ((event.clientY - rect.top) / rect.height) * canvas.height,
      combo >= 5 ? 10 : 5,
      combo >= 8 ? "spark" : "heart",
      canvas.width,
    );
    if (soundOn) {
      audio ??= createAudio();
      audio.play(combo);
    }
    if (navigator.vibrate && combo > 1) navigator.vibrate(combo >= 8 ? 18 : 10);
  };

  const release = () => {
    pressing = false;
    target = 0;
  };

  const applyDesign = (next: Partial<Design>) => {
    Object.assign(design, next);
    if (next.shape) syncChoice(root, "shape", next.shape);
    if (next.fill) syncChoice(root, "fill", next.fill);
    if (next.pattern) syncChoice(root, "pattern", next.pattern);
    if (next.eyes) syncChoice(root, "eyes", next.eyes);
    if (next.mouth) syncChoice(root, "mouth", next.mouth);
    if (next.stickers) syncStickers(root, next.stickers);
    if (typeof next.blush === "boolean" && blushBtn instanceof HTMLButtonElement) {
      blushBtn.classList.toggle("is-active", next.blush);
      blushBtn.setAttribute("aria-pressed", String(next.blush));
    }
    if (typeof next.label === "string" && labelInput instanceof HTMLInputElement) {
      labelInput.value = next.label;
    }
  };

  const onDown = (event: PointerEvent) => {
    canvas.setPointerCapture(event.pointerId);
    squishAt(event);
  };
  const onMove = (event: PointerEvent) => {
    if (pressing) point(event);
  };

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);

  root.addEventListener("click", (event) => {
    const t = event.target;
    if (!(t instanceof Element)) return;
    const tab = t.closest("[data-tab]");
    if (tab instanceof HTMLElement) {
      const id = tab.dataset.tab;
      root.querySelectorAll("[data-tab]").forEach((el) => {
        el.classList.toggle("is-active", el === tab);
        el.setAttribute("aria-selected", String(el === tab));
      });
      root.querySelectorAll("[data-pane]").forEach((pane) => {
        if (pane instanceof HTMLElement) pane.hidden = pane.dataset.pane !== id;
      });
      return;
    }
    const choice = t.closest("[data-choice]");
    if (choice instanceof HTMLElement) {
      const key = choice.dataset.choice;
      const value = choice.dataset.value;
      if (!key || value == null) return;
      if (key === "shape") applyDesign({ shape: value as ShapeId });
      if (key === "fill") applyDesign({ fill: value as FillId });
      if (key === "pattern") applyDesign({ pattern: value as PatternId });
      if (key === "eyes") applyDesign({ eyes: value as EyeId });
      if (key === "mouth") applyDesign({ mouth: value as MouthId });
      if (key === "sticker") applyDesign({ stickers: toggleSticker(design.stickers, value as StickerId) });
      return;
    }
    if (t.closest("[data-maker-blush]")) {
      applyDesign({ blush: !design.blush });
      return;
    }
    if (t.closest("[data-maker-surprise]")) {
      const rolled = rollBlindBox();
      applyDesign(rolled.design);
      rarity = rolled.rarity;
      spawnBurst(particles, canvas.width / 2, canvas.height / 2, 28, "confetti", canvas.width);
      spawnBurst(particles, canvas.width / 2, canvas.height * 0.4, 12, "spark", canvas.width);
      if (rarityEl instanceof HTMLElement) {
        rarityEl.hidden = false;
        rarityEl.dataset.rarity = rarity;
        const label = RARITY_LABELS[rarity][lang];
        rarityEl.textContent = lang === "ko" ? `${label} 뽑기!` : `${label} pull!`;
      }
      if (soundOn) {
        audio ??= createAudio();
        audio.play(6);
      }
      return;
    }
    if (t.closest("[data-maker-sound]") && soundBtn instanceof HTMLButtonElement) {
      soundOn = !soundOn;
      soundBtn.setAttribute("aria-pressed", String(soundOn));
      soundBtn.textContent = soundOn
        ? lang === "ko" ? "소리 켜짐" : "Sound on"
        : lang === "ko" ? "소리 꺼짐" : "Sound off";
      return;
    }
    if (t.closest("[data-maker-png]")) {
      const shot = document.createElement("canvas");
      shot.width = 1024;
      shot.height = 1024;
      const sctx = shot.getContext("2d");
      if (!sctx) return;
      drawSquishy(sctx, design, { width: 1024, height: 1024, background: "#faf6ef" });
      shot.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "my-squishy.png";
        a.click();
        URL.revokeObjectURL(a.href);
      });
      return;
    }
    if (t.closest("[data-maker-print]")) {
      const paper = (root.querySelector("[data-maker-paper]") as HTMLSelectElement | null)?.value === "letter"
        ? "letter"
        : "a4";
      const sheet = renderPrintSheet(design, paper, lang);
      const w = window.open("", "_blank");
      if (!w) return;
      const title = lang === "ko" ? "내 스퀴시 PDF 인쇄" : "Print my squishy";
      w.document.write(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${title}</title>
<style>
  @page { size: ${paper === "letter" ? "letter" : "A4"}; margin: 10mm; }
  body { margin: 0; background: #fff; }
  img { width: 100%; height: auto; display: block; }
</style></head><body><img alt="${title}" /></body></html>`);
      w.document.close();
      const img = w.document.querySelector("img");
      if (img instanceof HTMLImageElement) {
        img.src = sheet.toDataURL("image/png");
        img.onload = () => {
          w.focus();
          w.print();
        };
      }
    }
  });

  if (labelInput instanceof HTMLInputElement) {
    labelInput.addEventListener("input", () => {
      applyDesign({ label: clampLabel(labelInput.value) });
      if (labelInput.value.length > LABEL_MAX) labelInput.value = design.label;
    });
  }

  const onResize = () => resize();
  window.addEventListener("resize", onResize);
  resize();
  applyDesign({ ...design });
  raf = requestAnimationFrame(tick);

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", onResize);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", release);
    canvas.removeEventListener("pointercancel", release);
  };
}

export { FILLS };
