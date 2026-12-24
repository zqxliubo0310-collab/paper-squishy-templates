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

function strawberryMark(cx, cy, scale, mode) {
  const berry = mode === "color" ? "#E24B5A" : "#fff";
  const leaf = mode === "color" ? "#3E9A68" : "#fff";
  const seed = mode === "color" ? "#F7E7C6" : INK;
  const s = scale;
  return `
    <path d="M ${cx} ${cy + 22 * s}
      C ${cx - 20 * s} ${cy + 10 * s} ${cx - 18 * s} ${cy - 8 * s} ${cx} ${cy - 6 * s}
      C ${cx + 18 * s} ${cy - 8 * s} ${cx + 20 * s} ${cy + 10 * s} ${cx} ${cy + 22 * s} Z"
      fill="${berry}" stroke="${INK}" stroke-width="${3.2 * s}" stroke-linejoin="round"/>
    <path d="M ${cx - 13 * s} ${cy - 6 * s}
      Q ${cx - 6 * s} ${cy - 20 * s} ${cx} ${cy - 8 * s}
      Q ${cx + 6 * s} ${cy - 20 * s} ${cx + 13 * s} ${cy - 6 * s}
      Q ${cx} ${cy - 2 * s} ${cx - 13 * s} ${cy - 6 * s} Z"
      fill="${leaf}" stroke="${INK}" stroke-width="${2.4 * s}" stroke-linejoin="round"/>
    <circle cx="${cx - 6 * s}" cy="${cy + 4 * s}" r="${1.7 * s}" fill="${seed}"/>
    <circle cx="${cx + 6 * s}" cy="${cy + 6 * s}" r="${1.7 * s}" fill="${seed}"/>
    <circle cx="${cx}" cy="${cy + 13 * s}" r="${1.7 * s}" fill="${seed}"/>
  `;
}

function classicButter(mode, side) {
  const butter = mode === "color" ? "#F6E27A" : "#fff";
  const wrapper = mode === "color" ? "#F5C518" : "#fff";
  const wrapperBand = mode === "color" ? "#FFF4C2" : "#fff";
  const label = mode === "color" ? "#FFF9F0" : "#fff";
  const faceSvg = side === "front" ? face(240, 128, 1.2, mode) : "";
  const inner = `
    <rect x="28" y="54" width="424" height="192" rx="36" fill="${butter}" stroke="${INK}" stroke-width="5"/>
    <rect x="84" y="54" width="312" height="192" fill="${wrapper}" stroke="${INK}" stroke-width="5"/>
    <rect x="84" y="54" width="22" height="192" fill="${wrapperBand}" stroke="${INK}" stroke-width="3.5"/>
    <rect x="374" y="54" width="22" height="192" fill="${wrapperBand}" stroke="${INK}" stroke-width="3.5"/>
    <rect x="156" y="168" width="168" height="48" rx="10" fill="${label}" stroke="${INK}" stroke-width="3.4"/>
    ${faceSvg}
  `;
  const text = `<text x="240" y="198" text-anchor="middle" font-family="Avenir Next, Segoe UI, Helvetica Neue, Arial, sans-serif" font-size="18" font-weight="700" fill="${INK}" letter-spacing="1.6">BUTTER</text>`;
  return svgDoc(480, 300, `Classic butter paper squishy, ${side}, ${mode}`, wrapSide(480, side, inner, text));
}

function strawberryMilk(mode, side) {
  const carton = mode === "color" ? "#F7B7C8" : "#fff";
  const cap = mode === "color" ? "#FFF4F7" : "#fff";
  const band = mode === "color" ? "#E24B5A" : "#fff";
  const cream = mode === "color" ? "#FFF8EE" : "#fff";
  const faceSvg = side === "front" ? face(180, 292, 1.12, mode) : "";
  const berry = side === "front" ? strawberryMark(180, 188, 1.15, mode) : strawberryMark(180, 210, 1.35, mode);
  const cartonPath = "M 86 42 L 274 42 Q 292 42 294 60 L 318 448 Q 320 468 300 468 L 60 468 Q 40 468 42 448 L 66 60 Q 68 42 86 42 Z";
  const clipId = `carton-${mode}-${side}`;
  const inner = `
    <defs><clipPath id="${clipId}"><path d="${cartonPath}"/></clipPath></defs>
    <path d="${cartonPath}" fill="${carton}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <g clip-path="url(#${clipId})">
      <path d="M 78 42 L 282 42 L 276 92 L 84 92 Z" fill="${cap}" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
      <rect x="40" y="92" width="280" height="28" fill="${band}" stroke="${INK}" stroke-width="3.6"/>
    </g>
    <path d="${cartonPath}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <rect x="108" y="338" width="144" height="52" rx="12" fill="${cream}" stroke="${INK}" stroke-width="3.4"/>
    ${berry}
    ${faceSvg}
  `;
  const text = `<text x="180" y="372" text-anchor="middle" font-family="Avenir Next, Segoe UI, Helvetica Neue, Arial, sans-serif" font-size="18" font-weight="700" fill="${INK}" letter-spacing="1.4">MILK</text>`;
  return svgDoc(360, 500, `Strawberry milk carton paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner, text));
}

function toastBread(mode, side) {
  const crust = mode === "color" ? "#C4844A" : "#fff";
  const crumb = mode === "color" ? "#F6E2B8" : "#fff";
  const jam = mode === "color" ? "#D6453D" : "#fff";
  const butterPat = mode === "color" ? "#F5C518" : "#fff";
  const faceSvg = side === "front" ? face(210, 236, 1.18, mode) : "";
  const toppings = side === "front"
    ? `
      <ellipse cx="158" cy="156" rx="36" ry="22" fill="${jam}" stroke="${INK}" stroke-width="3.4"/>
      <rect x="226" y="136" width="54" height="38" rx="8" fill="${butterPat}" stroke="${INK}" stroke-width="3.4"/>
    `
    : `
      <ellipse cx="210" cy="156" rx="48" ry="24" fill="${jam}" stroke="${INK}" stroke-width="3.4"/>
    `;
  const inner = `
    <path d="M 78 108
      C 78 52 128 28 210 28
      C 292 28 342 52 342 108
      L 342 292
      C 342 338 300 368 210 368
      C 120 368 78 338 78 292
      Z" fill="${crust}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M 112 122
      C 112 82 148 64 210 64
      C 272 64 308 82 308 122
      L 308 282
      C 308 314 276 334 210 334
      C 144 334 112 314 112 282
      Z" fill="${crumb}" stroke="${INK}" stroke-width="4"/>
    ${toppings}
    ${faceSvg}
  `;
  return svgDoc(420, 400, `Kawaii toast bread paper squishy, ${side}, ${mode}`, wrapSide(420, side, inner));
}

function potatoChips(mode, side) {
  const bag = mode === "color" ? "#F0C14A" : "#fff";
  const crimp = mode === "color" ? "#E0A82E" : "#fff";
  const chip = mode === "color" ? "#F6E2B8" : "#fff";
  const label = mode === "color" ? "#FFF8EE" : "#fff";
  const faceSvg = side === "front" ? face(180, 268, 1.12, mode) : "";
  const chips = side === "front"
    ? `
      <ellipse cx="128" cy="188" rx="22" ry="14" transform="rotate(-18 128 188)" fill="${chip}" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="232" cy="196" rx="20" ry="13" transform="rotate(16 232 196)" fill="${chip}" stroke="${INK}" stroke-width="3"/>
    `
    : `
      <ellipse cx="180" cy="196" rx="28" ry="16" fill="${chip}" stroke="${INK}" stroke-width="3"/>
    `;
  const inner = `
    <rect x="48" y="36" width="264" height="428" rx="28" fill="${bag}" stroke="${INK}" stroke-width="5"/>
    <path d="M 56 78 L 304 78" fill="none" stroke="${INK}" stroke-width="3.4"/>
    <path d="M 56 422 L 304 422" fill="none" stroke="${INK}" stroke-width="3.4"/>
    <path d="M 64 52 L 80 70 L 96 52 L 112 70 L 128 52 L 144 70 L 160 52 L 176 70 L 192 52 L 208 70 L 224 52 L 240 70 L 256 52 L 272 70 L 288 52 L 304 70" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M 64 448 L 80 430 L 96 448 L 112 430 L 128 448 L 144 430 L 160 448 L 176 430 L 192 448 L 208 430 L 224 448 L 240 430 L 256 448 L 272 430 L 288 448 L 304 430" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="56" y="78" width="248" height="18" fill="${crimp}" stroke="${INK}" stroke-width="2.6"/>
    <rect x="56" y="404" width="248" height="18" fill="${crimp}" stroke="${INK}" stroke-width="2.6"/>
    ${chips}
    <rect x="108" y="328" width="144" height="48" rx="12" fill="${label}" stroke="${INK}" stroke-width="3.4"/>
    ${faceSvg}
  `;
  const text = `<text x="180" y="359" text-anchor="middle" font-family="Avenir Next, Segoe UI, Helvetica Neue, Arial, sans-serif" font-size="18" font-weight="700" fill="${INK}" letter-spacing="1.4">CHIPS</text>`;
  return svgDoc(360, 500, `Potato chips bag paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner, text));
}

function bobaTea(mode, side) {
  const cup = mode === "color" ? "#F4D7B0" : "#fff";
  const tea = mode === "color" ? "#C9844A" : "#fff";
  const lid = mode === "color" ? "#FFF8EE" : "#fff";
  const straw = mode === "color" ? "#E24B5A" : "#fff";
  const pearl = mode === "color" ? "#3A2A22" : "#fff";
  const faceSvg = side === "front" ? face(180, 292, 1.08, mode) : "";
  const pearls = `
    <circle cx="132" cy="418" r="11" fill="${pearl}" stroke="${INK}" stroke-width="3"/>
    <circle cx="158" cy="430" r="11" fill="${pearl}" stroke="${INK}" stroke-width="3"/>
    <circle cx="186" cy="420" r="11" fill="${pearl}" stroke="${INK}" stroke-width="3"/>
    <circle cx="214" cy="432" r="11" fill="${pearl}" stroke="${INK}" stroke-width="3"/>
    <circle cx="236" cy="416" r="11" fill="${pearl}" stroke="${INK}" stroke-width="3"/>
    <circle cx="146" cy="400" r="10" fill="${pearl}" stroke="${INK}" stroke-width="3"/>
    <circle cx="176" cy="404" r="10" fill="${pearl}" stroke="${INK}" stroke-width="3"/>
    <circle cx="206" cy="400" r="10" fill="${pearl}" stroke="${INK}" stroke-width="3"/>
  `;
  const inner = `
    <rect x="196" y="28" width="34" height="168" rx="12" fill="${straw}" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="180" cy="148" rx="108" ry="22" fill="${lid}" stroke="${INK}" stroke-width="4.5"/>
    <path d="M 78 156 L 282 156 L 262 462 Q 260 476 246 476 L 114 476 Q 100 476 98 462 Z" fill="${cup}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M 92 214 L 268 214 L 252 450 L 108 450 Z" fill="${tea}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    ${pearls}
    ${faceSvg}
  `;
  return svgDoc(360, 510, `Boba milk tea paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

export const designs = {
  "christmas-tree": { title: "Christmas Tree", width: 360, height: 500, draw: christmasTree },
  "gingerbread-cookie": { title: "Gingerbread Cookie", width: 360, height: 500, draw: gingerbreadCookie },
  "snowman": { title: "Snowman", width: 360, height: 500, draw: snowman },
  "candy-cane": { title: "Candy Cane", width: 360, height: 500, draw: candyCane },
  "christmas-butter": { title: "Christmas Butter", width: 480, height: 300, draw: christmasButter },
  "butter": { title: "Classic Butter", width: 480, height: 300, draw: classicButter },
  "strawberry-milk": { title: "Strawberry Milk", width: 360, height: 500, draw: strawberryMilk },
  "toast-bread": { title: "Kawaii Toast Bread", width: 420, height: 400, draw: toastBread },
  "potato-chips": { title: "Potato Chips Bag", width: 360, height: 500, draw: potatoChips },
  "boba-tea": { title: "Boba Milk Tea", width: 360, height: 510, draw: bobaTea },
};

export function pieceSvg(slug, mode, side) {
  return designs[slug].draw(mode, side);
}
