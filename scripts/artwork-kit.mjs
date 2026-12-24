export const INK = "#2A241C";

export function starPath(cx, cy, outer, inner, rotation = -Math.PI / 2) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = rotation + (i * Math.PI) / 5;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return `M ${pts.map((p) => p.map((n) => n.toFixed(2)).join(" ")).join(" L ")} Z`;
}

export function face(cx, cy, scale, mode) {
  const s = scale;
  const blush = mode === "color"
    ? `<ellipse cx="${cx - 16 * s}" cy="${cy + 6 * s}" rx="${8 * s}" ry="${5 * s}" fill="#F4A8A0" opacity="0.85"/>
       <ellipse cx="${cx + 16 * s}" cy="${cy + 6 * s}" rx="${8 * s}" ry="${5 * s}" fill="#F4A8A0" opacity="0.85"/>`
    : "";
  const shine = mode === "color"
    ? `<circle cx="${cx - 9.5 * s}" cy="${cy - 8 * s}" r="${2.2 * s}" fill="#fff"/>
       <circle cx="${cx + 6.5 * s}" cy="${cy - 8 * s}" r="${2.2 * s}" fill="#fff"/>`
    : "";
  return `
    ${blush}
    <circle cx="${cx - 8 * s}" cy="${cy - 5 * s}" r="${4.2 * s}" fill="${INK}"/>
    <circle cx="${cx + 8 * s}" cy="${cy - 5 * s}" r="${4.2 * s}" fill="${INK}"/>
    ${shine}
    <path d="M ${cx - 9 * s} ${cy + 8 * s} Q ${cx} ${cy + 16 * s} ${cx + 9 * s} ${cy + 8 * s}" fill="none" stroke="${INK}" stroke-width="${2.6 * s}" stroke-linecap="round"/>
  `;
}

export function svgDoc(width, height, title, inner) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${title}">
  <title>${title}</title>
  ${inner}
</svg>
`;
}

export function wrapSide(width, side, body, extras = "") {
  if (side === "back") {
    return `<g transform="translate(${width}, 0) scale(-1, 1)">${body}</g>${extras}`;
  }
  return `${body}${extras}`;
}

export const paint = (mode, color) => (mode === "color" ? color : "#fff");

export function piece(width, height, title, mode, side, inner, extras = "") {
  return svgDoc(width, height, title, wrapSide(width, side, inner, extras));
}

export function eyesFace(cx, cy, scale, mode, side) {
  return side === "front" ? face(cx, cy, scale, mode) : "";
}

export function oval(cx, cy, rx, ry, fill, sw = 5) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
}

export function circ(cx, cy, r, fill, sw = 4) {
  const stroke = sw > 0 ? ` stroke="${INK}" stroke-width="${sw}"` : "";
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${stroke}/>`;
}

export function rect(x, y, w, h, fill, sw = 5, rx = 0) {
  const stroke = sw > 0 ? ` stroke="${INK}" stroke-width="${sw}"` : "";
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${stroke}/>`;
}

export function path(d, fill, sw = 5) {
  const stroke = sw > 0 ? ` stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : "";
  return `<path d="${d}" fill="${fill}"${stroke}/>`;
}

export function line(d, sw = 3.4, color = INK) {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export function label(x, y, text, size = 16) {
  return `<text x="${x}" y="${y}" text-anchor="middle" font-family="Avenir Next, Segoe UI, Helvetica Neue, Arial, sans-serif" font-size="${size}" font-weight="700" fill="${INK}" letter-spacing="1.2">${text}</text>`;
}
