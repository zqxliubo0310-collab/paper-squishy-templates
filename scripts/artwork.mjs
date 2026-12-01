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

export function bauble(cx, cy, r, fill, mode) {
  const body = mode === "color" ? fill : "#fff";
  const glint = mode === "color"
    ? `<circle cx="${cx - r * 0.3}" cy="${cy - r * 0.3}" r="${r * 0.22}" fill="#fff" opacity="0.75"/>`
    : "";
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${body}" stroke="${INK}" stroke-width="3.5"/>${glint}`;
}

function christmasTree(mode, side) {
  const starFill = mode === "color" ? "#E8B84A" : "#fff";
  const t1 = mode === "color" ? "#3E9A68" : "#fff";
  const t2 = mode === "color" ? "#2F7D54" : "#fff";
  const t3 = mode === "color" ? "#246646" : "#fff";
  const trunk = mode === "color" ? "#8B5A2B" : "#fff";
  const sw = 4.2;
  const faceSvg = side === "front" ? face(180, 228, 1.05, mode) : "";
  const inner = `
    <g fill="none" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">
      <rect x="152" y="390" width="56" height="58" rx="8" fill="${trunk}" stroke-width="${sw}"/>
      <path d="M180 252 L328 402 Q180 376 32 402 Z" fill="${t3}" stroke-width="${sw}"/>
      <path d="M180 168 L292 308 Q180 286 68 308 Z" fill="${t2}" stroke-width="${sw}"/>
      <path d="M180 86 L250 188 Q180 172 110 188 Z" fill="${t1}" stroke-width="${sw}"/>
      <path d="${starPath(180, 58, 32, 13.5)}" fill="${starFill}" stroke-width="${sw}"/>
    </g>
    ${bauble(142, 250, 11, "#C44536", mode)}
    ${bauble(218, 268, 10, "#E8B84A", mode)}
    ${bauble(168, 330, 12, "#F7E7C6", mode)}
    ${bauble(236, 348, 11, "#C44536", mode)}
    ${bauble(112, 360, 10, "#E8B84A", mode)}
    ${bauble(156, 160, 8, "#C44536", mode)}
    ${bauble(208, 176, 7.5, "#F7E7C6", mode)}
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Christmas tree paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function gingerbreadCookie(mode, side) {
  const dough = mode === "color" ? "#C4844A" : "#fff";
  const icing = mode === "color" ? "#FFF8EE" : "#fff";
  const icingStroke = mode === "color" ? icing : INK;
  const body = `
    M 180 36
    C 224 36 254 70 254 112
    C 254 136 242 156 224 168
    C 268 170 302 184 310 210
    C 316 230 300 246 278 244
    C 250 242 228 228 220 212
    C 228 248 232 282 230 312
    C 266 316 284 356 282 402
    C 280 436 252 456 224 452
    C 198 448 196 416 200 376
    C 190 376 170 376 160 376
    C 164 416 162 448 136 452
    C 108 456 80 436 78 402
    C 76 356 94 316 130 312
    C 128 282 132 248 140 212
    C 132 228 110 242 82 244
    C 60 246 44 230 50 210
    C 58 184 92 170 136 168
    C 118 156 106 136 106 112
    C 106 70 136 36 180 36
    Z`;
  const faceSvg = side === "front" ? face(180, 118, 1.15, mode) : "";
  const inner = `
    <path d="${body}" fill="${dough}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M138 86 Q180 58 222 86" fill="none" stroke="${icingStroke}" stroke-width="${mode === "color" ? 11 : 4.5}" stroke-linecap="round"/>
    <path d="M70 214 Q96 200 122 214" fill="none" stroke="${icingStroke}" stroke-width="${mode === "color" ? 8 : 4}" stroke-linecap="round"/>
    <path d="M238 214 Q264 200 290 214" fill="none" stroke="${icingStroke}" stroke-width="${mode === "color" ? 8 : 4}" stroke-linecap="round"/>
    <path d="M108 410 Q134 392 148 418" fill="none" stroke="${icingStroke}" stroke-width="${mode === "color" ? 8 : 4}" stroke-linecap="round"/>
    <path d="M212 418 Q226 392 252 410" fill="none" stroke="${icingStroke}" stroke-width="${mode === "color" ? 8 : 4}" stroke-linecap="round"/>
    <circle cx="180" cy="210" r="7" fill="${icing}" stroke="${INK}" stroke-width="3"/>
    <circle cx="180" cy="242" r="7" fill="${icing}" stroke="${INK}" stroke-width="3"/>
    <circle cx="180" cy="274" r="7" fill="${icing}" stroke="${INK}" stroke-width="3"/>
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Gingerbread cookie paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function snowman(mode, side) {
  const snow = mode === "color" ? "#FFFBFF" : "#fff";
  const beanie = mode === "color" ? "#2F7A58" : "#fff";
  const cuff = mode === "color" ? "#E8F3EA" : "#fff";
  const pom = mode === "color" ? "#E8B84A" : "#fff";
  const scarf = mode === "color" ? "#C44536" : "#fff";
  const scarfDark = mode === "color" ? "#9E2F24" : "#fff";
  const carrot = mode === "color" ? "#E07030" : "#fff";
  const faceSvg = side === "front" ? `
    ${face(180, 214, 1.12, mode)}
    <path d="M180 224 L214 230 L180 236 Z" fill="${carrot}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
  ` : "";
  const buttons = side === "front"
    ? `<circle cx="180" cy="318" r="6" fill="${INK}"/><circle cx="180" cy="350" r="6" fill="${INK}"/><circle cx="180" cy="382" r="6" fill="${INK}"/>`
    : "";
  const inner = `
    <circle cx="180" cy="360" r="108" fill="${snow}" stroke="${INK}" stroke-width="5"/>
    <circle cx="180" cy="208" r="80" fill="${snow}" stroke="${INK}" stroke-width="5"/>
    <path d="M108 168 C108 112 140 78 180 78 C220 78 252 112 252 168 L248 176 C248 176 112 176 112 176 Z" fill="${beanie}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <rect x="108" y="160" width="144" height="26" rx="10" fill="${cuff}" stroke="${INK}" stroke-width="4"/>
    <circle cx="180" cy="70" r="16" fill="${pom}" stroke="${INK}" stroke-width="4"/>
    <path d="M108 248 C120 276 240 276 252 248 C246 292 114 292 108 248 Z" fill="${scarf}" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
    <path d="M210 268 L236 350 Q222 360 206 344 L200 276 Z" fill="${scarfDark}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M222 300 L248 312" fill="none" stroke="${mode === "color" ? "#F7E7C6" : INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M218 324 L244 334" fill="none" stroke="${mode === "color" ? "#F7E7C6" : INK}" stroke-width="4" stroke-linecap="round"/>
    ${buttons}
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Snowman paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function candyCane(mode, side) {
  const red = mode === "color" ? "#D6453D" : "#fff";
  const white = mode === "color" ? "#FFF8F4" : "#fff";
  const bow = mode === "color" ? "#2F7A58" : "#fff";
  const center = "M 118 430 L 118 175 C 118 88 202 52 258 96 C 304 132 304 200 250 214";
  const faceSvg = side === "front" ? face(258, 128, 1, mode) : "";
  const stripes = mode === "color"
    ? `<path d="${center}" fill="none" stroke="${red}" stroke-width="70" stroke-linecap="butt" stroke-dasharray="30 26" stroke-dashoffset="8"/>`
    : "";
  const inner = `
    <g transform="translate(-22, 0)">
      <path d="${center}" fill="none" stroke="${INK}" stroke-width="80" stroke-linecap="round"/>
      <path d="${center}" fill="none" stroke="${white}" stroke-width="70" stroke-linecap="round"/>
      ${stripes}
      <path d="M 86 348 C 70 330 70 304 92 300 C 108 298 118 316 118 334" fill="${bow}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M 150 348 C 166 330 166 304 144 300 C 128 298 118 316 118 334" fill="${bow}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="118" cy="338" r="12" fill="${bow}" stroke="${INK}" stroke-width="3.5"/>
      ${faceSvg}
    </g>
  `;
  return svgDoc(360, 500, `Candy cane paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function christmasButter(mode, side) {
  const butter = mode === "color" ? "#F3E29A" : "#fff";
  const wrapper = mode === "color" ? "#DFF3E6" : "#fff";
  const wrapperBand = mode === "color" ? "#C44536" : "#fff";
  const label = mode === "color" ? "#FFF9F0" : "#fff";
  const faceSvg = side === "front" ? face(240, 128, 1.2, mode) : "";
  const holly = (x, y) => `
    <ellipse cx="${x - 7}" cy="${y}" rx="9" ry="5" transform="rotate(-28 ${x - 7} ${y})" fill="${mode === "color" ? "#2F7A58" : "#fff"}" stroke="${INK}" stroke-width="2.4"/>
    <ellipse cx="${x + 7}" cy="${y}" rx="9" ry="5" transform="rotate(28 ${x + 7} ${y})" fill="${mode === "color" ? "#2F7A58" : "#fff"}" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="${x}" cy="${y + 3}" r="3.2" fill="${mode === "color" ? "#C44536" : "#fff"}" stroke="${INK}" stroke-width="2"/>
  `;
  const inner = `
    <rect x="28" y="54" width="424" height="192" rx="36" fill="${butter}" stroke="${INK}" stroke-width="5"/>
    <rect x="84" y="54" width="312" height="192" fill="${wrapper}" stroke="${INK}" stroke-width="5"/>
    <rect x="84" y="54" width="22" height="192" fill="${wrapperBand}" stroke="${INK}" stroke-width="3.5"/>
    <rect x="374" y="54" width="22" height="192" fill="${wrapperBand}" stroke="${INK}" stroke-width="3.5"/>
    ${holly(140, 86)}
    ${holly(340, 86)}
    ${holly(140, 214)}
    ${holly(340, 214)}
    <rect x="156" y="168" width="168" height="48" rx="10" fill="${label}" stroke="${INK}" stroke-width="3.4"/>
    ${faceSvg}
  `;
  const text = `<text x="240" y="198" text-anchor="middle" font-family="Avenir Next, Segoe UI, Helvetica Neue, Arial, sans-serif" font-size="16" font-weight="700" fill="${INK}" letter-spacing="1.2">HOLIDAY BUTTER</text>`;
  return svgDoc(480, 300, `Christmas butter paper squishy, ${side}, ${mode}`, wrapSide(480, side, inner, text));
}

export const designs = {
  "christmas-tree": { title: "Christmas Tree", width: 360, height: 500, draw: christmasTree },
  "gingerbread-cookie": { title: "Gingerbread Cookie", width: 360, height: 500, draw: gingerbreadCookie },
  "snowman": { title: "Snowman", width: 360, height: 500, draw: snowman },
  "candy-cane": { title: "Candy Cane", width: 360, height: 500, draw: candyCane },
  "christmas-butter": { title: "Christmas Butter", width: 480, height: 300, draw: christmasButter },
};

export function pieceSvg(slug, mode, side) {
  return designs[slug].draw(mode, side);
}
