import { INK, starPath, face, svgDoc, wrapSide } from "./artwork.mjs";

function fill(mode, color) {
  return mode === "color" ? color : "#fff";
}

function glint(cx, cy, r, mode) {
  if (mode !== "color") return "";
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" opacity="0.75"/>`;
}

function holly(x, y, scale, mode) {
  const s = scale;
  const leaf = fill(mode, "#2F7A58");
  const berry = fill(mode, "#C44536");
  return `
    <ellipse cx="${x - 8 * s}" cy="${y}" rx="${10 * s}" ry="${5.5 * s}" transform="rotate(-28 ${x - 8 * s} ${y})" fill="${leaf}" stroke="${INK}" stroke-width="${2.4 * s}"/>
    <ellipse cx="${x + 8 * s}" cy="${y}" rx="${10 * s}" ry="${5.5 * s}" transform="rotate(28 ${x + 8 * s} ${y})" fill="${leaf}" stroke="${INK}" stroke-width="${2.4 * s}"/>
    <circle cx="${x}" cy="${y + 3.2 * s}" r="${3.3 * s}" fill="${berry}" stroke="${INK}" stroke-width="${2 * s}"/>
  `;
}

function smallBow(cx, cy, color, mode, scale = 1) {
  const s = scale;
  const fillC = fill(mode, color);
  return `
    <path d="M ${cx - 28 * s} ${cy + 10 * s} C ${cx - 40 * s} ${cy - 16 * s} ${cx - 8 * s} ${cy - 18 * s} ${cx} ${cy} C ${cx - 8 * s} ${cy + 6 * s} ${cx - 18 * s} ${cy + 14 * s} ${cx - 28 * s} ${cy + 10 * s} Z" fill="${fillC}" stroke="${INK}" stroke-width="${3.2 * s}" stroke-linejoin="round"/>
    <path d="M ${cx + 28 * s} ${cy + 10 * s} C ${cx + 40 * s} ${cy - 16 * s} ${cx + 8 * s} ${cy - 18 * s} ${cx} ${cy} C ${cx + 8 * s} ${cy + 6 * s} ${cx + 18 * s} ${cy + 14 * s} ${cx + 28 * s} ${cy + 10 * s} Z" fill="${fillC}" stroke="${INK}" stroke-width="${3.2 * s}" stroke-linejoin="round"/>
    <circle cx="${cx}" cy="${cy + 2 * s}" r="${8 * s}" fill="${fillC}" stroke="${INK}" stroke-width="${3.2 * s}"/>
  `;
}

function christmasStocking(mode, side) {
  const red = fill(mode, "#C44536");
  const cuff = fill(mode, "#FFF8F0");
  const toe = fill(mode, "#E8B84A");
  const faceSvg = side === "front" ? face(168, 210, 1.05, mode) : "";
  const inner = `
    <path d="M102 128 L102 318 C102 348 88 372 74 396 C60 422 78 452 120 458 C154 463 186 448 214 430 L292 382 C318 366 324 334 300 320 L248 348 L248 128 Z" fill="${red}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M248 348 L292 382 C304 374 308 360 300 350 Z" fill="${toe}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="86" y="84" width="178" height="62" rx="22" fill="${cuff}" stroke="${INK}" stroke-width="5"/>
    <path d="M164 84 C164 58 196 52 198 78" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    ${holly(168, 112, 0.95, mode)}
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Christmas stocking paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function wrappedGift(mode, side) {
  const paper = fill(mode, "#3E9A68");
  const lid = fill(mode, "#2F7D54");
  const ribbon = fill(mode, "#C44536");
  const faceSvg = side === "front" ? face(180, 300, 1.15, mode) : "";
  const inner = `
    <rect x="62" y="196" width="236" height="214" rx="22" fill="${paper}" stroke="${INK}" stroke-width="5"/>
    <rect x="50" y="150" width="260" height="62" rx="16" fill="${lid}" stroke="${INK}" stroke-width="5"/>
    <rect x="164" y="150" width="32" height="260" fill="${ribbon}" stroke="${INK}" stroke-width="3.5"/>
    <rect x="62" y="268" width="236" height="28" fill="${ribbon}" stroke="${INK}" stroke-width="3.5"/>
    ${smallBow(180, 128, "#C44536", mode, 1.25)}
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Wrapped gift paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function christmasBell(mode, side) {
  const gold = fill(mode, "#E8B84A");
  const goldDark = fill(mode, "#C4923A");
  const cap = fill(mode, "#B8872F");
  const faceSvg = side === "front" ? face(180, 210, 1.1, mode) : "";
  const inner = `
    <rect x="154" y="46" width="52" height="28" rx="8" fill="${cap}" stroke="${INK}" stroke-width="4"/>
    <path d="M168 46 C168 28 192 28 192 46" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <path d="M180 74 C248 74 286 158 286 250 L308 328 C314 352 296 376 180 376 C64 376 46 352 52 328 L74 250 C74 158 112 74 180 74 Z" fill="${gold}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="180" cy="376" rx="128" ry="22" fill="${goldDark}" stroke="${INK}" stroke-width="4.5"/>
    <circle cx="180" cy="408" r="18" fill="${goldDark}" stroke="${INK}" stroke-width="4"/>
    ${smallBow(180, 96, "#C44536", mode, 0.85)}
    ${glint(132, 160, 16, mode)}
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Christmas bell paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function christmasOrnament(mode, side) {
  const glass = fill(mode, "#C44536");
  const stripe = fill(mode, "#F7E7C6");
  const cap = fill(mode, "#E8B84A");
  const faceSvg = side === "front" ? face(180, 268, 1.2, mode) : "";
  const inner = `
    <path d="M168 78 C168 60 192 60 192 78" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <rect x="146" y="78" width="68" height="36" rx="8" fill="${cap}" stroke="${INK}" stroke-width="4.5"/>
    <circle cx="180" cy="280" r="148" fill="${glass}" stroke="${INK}" stroke-width="5"/>
    <path d="M46 232 H314" fill="none" stroke="${mode === "color" ? stripe : INK}" stroke-width="${mode === "color" ? 26 : 5}"/>
    <path d="M58 314 H302" fill="none" stroke="${mode === "color" ? stripe : INK}" stroke-width="${mode === "color" ? 18 : 4.5}"/>
    ${glint(118, 190, 22, mode)}
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Christmas ornament paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function reindeer(mode, side) {
  const fur = fill(mode, "#C4844A");
  const antler = fill(mode, "#8B5A2B");
  const ear = fill(mode, "#A56A3A");
  const innerEar = fill(mode, "#E8B4A0");
  const scarf = fill(mode, "#2F7A58");
  const nose = fill(mode, "#4A2E1C");
  const faceSvg = side === "front" ? `
    ${face(180, 214, 1.12, mode)}
    <ellipse cx="180" cy="230" rx="10" ry="8" fill="${nose}" stroke="${INK}" stroke-width="2.4"/>
    ${mode === "color" ? `<circle cx="176" cy="227" r="2.2" fill="#fff" opacity="0.8"/>` : ""}
  ` : "";
  const inner = `
    <path d="M92 126 C70 70 86 42 112 58 C122 64 128 86 130 108" fill="${antler}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M78 86 C58 70 70 42 96 58 C104 64 100 86 94 96" fill="${antler}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M268 126 C290 70 274 42 248 58 C238 64 232 86 230 108" fill="${antler}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M282 86 C302 70 290 42 264 58 C256 64 260 86 266 96" fill="${antler}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <ellipse cx="112" cy="150" rx="22" ry="28" transform="rotate(-20 112 150)" fill="${ear}" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="248" cy="150" rx="22" ry="28" transform="rotate(20 248 150)" fill="${ear}" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="112" cy="152" rx="10" ry="14" transform="rotate(-20 112 152)" fill="${innerEar}" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="248" cy="152" rx="10" ry="14" transform="rotate(20 248 152)" fill="${innerEar}" stroke="${INK}" stroke-width="2"/>
    <circle cx="180" cy="208" r="86" fill="${fur}" stroke="${INK}" stroke-width="5"/>
    <circle cx="180" cy="360" r="108" fill="${fur}" stroke="${INK}" stroke-width="5"/>
    <path d="M108 276 C122 308 238 308 252 276 C246 322 114 322 108 276 Z" fill="${scarf}" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
    <path d="M214 300 L236 372 Q220 382 204 364 L200 308 Z" fill="${fill(mode, "#246646")}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Reindeer paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function santaHat(mode, side) {
  const red = fill(mode, "#C44536");
  const cuff = fill(mode, "#FFF8F0");
  const pom = fill(mode, "#FFF8F0");
  const faceSvg = side === "front" ? face(200, 230, 1.15, mode) : "";
  const inner = `
    <path d="M54 330 C70 150 150 70 268 118 C210 150 188 200 214 330 Z" fill="${red}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="286" cy="116" r="32" fill="${pom}" stroke="${INK}" stroke-width="5"/>
    <rect x="42" y="312" width="188" height="64" rx="24" fill="${cuff}" stroke="${INK}" stroke-width="5"/>
    ${glint(150, 170, 16, mode)}
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Santa hat paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function hotCocoaMug(mode, side) {
  const mug = fill(mode, "#F4E2B8");
  const band = fill(mode, "#C44536");
  const cocoa = fill(mode, "#6B3A2A");
  const cream = fill(mode, "#FFF8F0");
  const caneRed = fill(mode, "#C44536");
  const caneWhite = fill(mode, "#FFF8F0");
  const faceSvg = side === "front" ? face(168, 300, 1.12, mode) : "";
  const inner = `
    <path d="M250 230 C318 230 330 270 330 304 C330 344 300 372 250 372" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/>
    <path d="M250 230 C318 230 330 270 330 304 C330 344 300 372 250 372" fill="none" stroke="${fill(mode, "#E8D49A")}" stroke-width="12" stroke-linecap="round"/>
    <rect x="62" y="196" width="214" height="230" rx="28" fill="${mug}" stroke="${INK}" stroke-width="5"/>
    <rect x="62" y="320" width="214" height="36" fill="${band}" stroke="${INK}" stroke-width="3.5"/>
    <path d="M74 208 C74 188 250 188 264 208 L264 236 C200 220 120 220 74 236 Z" fill="${cocoa}" stroke="${INK}" stroke-width="4"/>
    <path d="M88 200 C100 150 140 148 150 188 C170 146 220 148 230 196 C210 176 120 176 88 200 Z" fill="${cream}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M210 168 C226 120 258 116 268 150 C276 176 258 188 246 176" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
    <path d="M210 168 C226 120 258 116 268 150 C276 176 258 188 246 176" fill="none" stroke="${caneWhite}" stroke-width="10" stroke-linecap="round"/>
    <path d="M210 168 C226 120 258 116 268 150 C276 176 258 188 246 176" fill="none" stroke="${caneRed}" stroke-width="10" stroke-linecap="round" stroke-dasharray="9 9"/>
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Hot cocoa mug paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function christmasWreath(mode, side) {
  const outer = fill(mode, "#2F7A58");
  const innerRing = fill(mode, "#3E9A68");
  const center = fill(mode, "#F7EFE3");
  const berry = fill(mode, "#C44536");
  const faceSvg = side === "front" ? face(180, 250, 1.15, mode) : "";
  const berries = [
    [180, 86], [250, 112], [292, 180], [292, 320], [250, 388],
    [180, 414], [110, 388], [68, 320], [68, 180], [110, 112],
  ];
  const inner = `
    <circle cx="180" cy="250" r="168" fill="${outer}" stroke="${INK}" stroke-width="5"/>
    <circle cx="180" cy="250" r="132" fill="${innerRing}" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="180" cy="250" r="86" fill="${center}" stroke="${INK}" stroke-width="5"/>
    ${berries.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${berry}" stroke="${INK}" stroke-width="3"/>`).join("")}
    ${smallBow(180, 430, "#C44536", mode, 1.15)}
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Christmas wreath paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function gingerbreadHouse(mode, side) {
  const dough = fill(mode, "#C4844A");
  const roof = fill(mode, "#8B5A2B");
  const icing = fill(mode, "#FFF8EE");
  const door = fill(mode, "#6B3A2A");
  const window = fill(mode, "#F3E29A");
  const faceSvg = side === "front" ? face(180, 268, 0.95, mode) : "";
  const icingStroke = mode === "color" ? icing : INK;
  const inner = `
    <path d="M48 210 L180 70 L312 210 Z" fill="${roof}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M64 196 Q180 130 296 196" fill="none" stroke="${icingStroke}" stroke-width="${mode === "color" ? 14 : 5}" stroke-linecap="round"/>
    <rect x="70" y="208" width="220" height="214" rx="12" fill="${dough}" stroke="${INK}" stroke-width="5"/>
    <rect x="148" y="310" width="64" height="112" rx="10" fill="${door}" stroke="${INK}" stroke-width="4"/>
    <circle cx="198" cy="368" r="5" fill="${fill(mode, "#E8B84A")}" stroke="${INK}" stroke-width="2"/>
    <rect x="92" y="248" width="48" height="48" rx="8" fill="${window}" stroke="${INK}" stroke-width="3.5"/>
    <rect x="220" y="248" width="48" height="48" rx="8" fill="${window}" stroke="${INK}" stroke-width="3.5"/>
    <path d="M116 248 V296 M92 272 H140" stroke="${INK}" stroke-width="3"/>
    <path d="M244 248 V296 M220 272 H268" stroke="${INK}" stroke-width="3"/>
    <path d="M70 220 Q100 236 130 220 Q160 236 180 220 Q200 236 230 220 Q260 236 290 220" fill="none" stroke="${icingStroke}" stroke-width="${mode === "color" ? 8 : 4}" stroke-linecap="round"/>
    ${holly(180, 150, 1.05, mode)}
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Gingerbread house paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function christmasStar(mode, side) {
  const gold = fill(mode, "#E8B84A");
  const faceSvg = side === "front" ? face(180, 255, 1.15, mode) : "";
  const inner = `
    <path d="${starPath(180, 250, 168, 72)}" fill="${gold}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    ${glint(132, 200, 16, mode)}
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Christmas star paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function holidayPenguin(mode, side) {
  const body = fill(mode, "#2A241C");
  const belly = fill(mode, "#FFF8F0");
  const beak = fill(mode, "#E07030");
  const feet = fill(mode, "#E07030");
  const hat = fill(mode, "#C44536");
  const cuff = fill(mode, "#FFF8F0");
  const pom = fill(mode, "#E8B84A");
  const faceSvg = side === "front" ? `
    ${mode === "color" ? `<ellipse cx="154" cy="214" rx="9" ry="6" fill="#F4A8A0" opacity="0.85"/><ellipse cx="206" cy="214" rx="9" ry="6" fill="#F4A8A0" opacity="0.85"/>` : ""}
    <circle cx="162" cy="200" r="5" fill="${INK}"/>
    <circle cx="198" cy="200" r="5" fill="${INK}"/>
    ${mode === "color" ? `<circle cx="160.5" cy="198" r="1.8" fill="#fff"/><circle cx="196.5" cy="198" r="1.8" fill="#fff"/>` : ""}
    <path d="M168 218 L180 236 L192 218 Z" fill="${beak}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
  ` : "";
  const inner = `
    <ellipse cx="118" cy="430" rx="36" ry="16" fill="${feet}" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="242" cy="430" rx="36" ry="16" fill="${feet}" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="180" cy="280" rx="118" ry="156" fill="${body}" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="180" cy="300" rx="78" ry="118" fill="${belly}" stroke="${INK}" stroke-width="4.5"/>
    <ellipse cx="70" cy="290" rx="24" ry="40" transform="rotate(-18 70 290)" fill="${body}" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="290" cy="290" rx="24" ry="40" transform="rotate(18 290 290)" fill="${body}" stroke="${INK}" stroke-width="4"/>
    <path d="M118 168 C118 108 146 78 180 78 C214 78 242 108 242 168 Z" fill="${hat}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <rect x="112" y="156" width="136" height="24" rx="10" fill="${cuff}" stroke="${INK}" stroke-width="4"/>
    <circle cx="180" cy="70" r="16" fill="${pom}" stroke="${INK}" stroke-width="4"/>
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Holiday penguin paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function christmasPudding(mode, side) {
  const pudding = fill(mode, "#6B3A2A");
  const icing = fill(mode, "#FFF8F0");
  const plate = fill(mode, "#F7E7C6");
  const faceSvg = side === "front" ? face(180, 280, 1.15, mode) : "";
  const inner = `
    <ellipse cx="180" cy="422" rx="150" ry="28" fill="${plate}" stroke="${INK}" stroke-width="5"/>
    <path d="M54 300 C54 170 100 110 180 110 C260 110 306 170 306 300 C306 380 250 422 180 422 C110 422 54 380 54 300 Z" fill="${pudding}" stroke="${INK}" stroke-width="5"/>
    <path d="M70 200 C110 150 150 160 180 150 C220 138 250 160 290 200 C270 230 250 214 230 236 C210 214 180 250 150 228 C120 214 100 240 70 200 Z" fill="${icing}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    ${holly(180, 128, 1.2, mode)}
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Christmas pudding paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function snowflake(mode, side) {
  const ice = fill(mode, "#E7F5FB");
  const core = fill(mode, "#F7FBFE");
  const faceSvg = side === "front" ? face(180, 250, 1.05, mode) : "";
  const arms = Array.from({ length: 6 }, (_, i) => {
    const a = -90 + i * 60;
    return `
      <g transform="rotate(${a} 180 250)">
        <rect x="168" y="86" width="24" height="170" rx="12" fill="${ice}" stroke="${INK}" stroke-width="4"/>
        <polygon points="180,70 198,108 162,108" fill="${ice}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <rect x="144" y="150" width="72" height="16" rx="8" fill="${ice}" stroke="${INK}" stroke-width="3.5"/>
        <rect x="152" y="188" width="56" height="14" rx="7" fill="${ice}" stroke="${INK}" stroke-width="3.2"/>
      </g>`;
  }).join("");
  const inner = `
    ${arms}
    <circle cx="180" cy="250" r="72" fill="${core}" stroke="${INK}" stroke-width="5"/>
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Snowflake paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function christmasMitten(mode, side) {
  const wool = fill(mode, "#C44536");
  const cuff = fill(mode, "#FFF8F0");
  const pattern = fill(mode, "#E8B84A");
  const faceSvg = side === "front" ? face(176, 240, 1.1, mode) : "";
  const inner = `
    <path d="M96 180
      C96 110 132 70 180 70
      C228 70 262 114 262 180
      L262 340
      C262 372 236 396 180 396
      C124 396 96 372 96 340
      Z" fill="${wool}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M262 210 C318 200 330 250 300 278 C280 296 262 286 262 260 Z" fill="${wool}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <rect x="86" y="372" width="188" height="58" rx="22" fill="${cuff}" stroke="${INK}" stroke-width="5"/>
    <circle cx="176" cy="330" r="10" fill="${pattern}" stroke="${INK}" stroke-width="3"/>
    <circle cx="176" cy="150" r="8" fill="${pattern}" stroke="${INK}" stroke-width="3"/>
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Christmas mitten paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function christmasCandle(mode, side) {
  const wax = fill(mode, "#FFF4D6");
  const band = fill(mode, "#C44536");
  const flame = fill(mode, "#E8B84A");
  const flameInner = fill(mode, "#F7E7C6");
  const wick = INK;
  const faceSvg = side === "front" ? face(180, 280, 1.12, mode) : "";
  const inner = `
    <path d="M180 46 C198 86 198 114 180 140 C162 114 162 86 180 46 Z" fill="${flame}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M180 84 C190 106 188 122 180 136 C172 122 170 106 180 84 Z" fill="${flameInner}" stroke="${INK}" stroke-width="2.4"/>
    <path d="M180 140 L180 168" stroke="${wick}" stroke-width="4" stroke-linecap="round"/>
    <rect x="96" y="164" width="168" height="268" rx="28" fill="${wax}" stroke="${INK}" stroke-width="5"/>
    <rect x="96" y="348" width="168" height="34" fill="${band}" stroke="${INK}" stroke-width="3.5"/>
    ${holly(180, 430, 1.1, mode)}
    ${glint(132, 210, 14, mode)}
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Christmas candle paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function holidaySleigh(mode, side) {
  const body = fill(mode, "#C44536");
  const trim = fill(mode, "#E8B84A");
  const runner = fill(mode, "#8B5A2B");
  const gift = fill(mode, "#2F7A58");
  const ribbon = fill(mode, "#F7E7C6");
  const faceSvg = side === "front" ? face(200, 230, 1, mode) : "";
  const inner = `
    <path d="M70 400 L70 372 C46 372 36 352 52 340 L86 340 L86 400 C70 412 54 412 46 400" fill="${runner}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M290 400 L290 372 C318 372 330 350 312 338 L270 338 L270 400 C286 412 304 412 314 400" fill="${runner}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M70 372 H290" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M58 300 C58 250 80 220 130 210 L250 210 C310 210 330 250 322 300 C334 318 330 350 250 350 L90 350 C50 350 46 322 58 300 Z" fill="${body}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M78 250 H300" fill="none" stroke="${trim}" stroke-width="${mode === "color" ? 10 : 4}" stroke-linecap="round"/>
    <rect x="118" y="128" width="86" height="86" rx="12" fill="${gift}" stroke="${INK}" stroke-width="4"/>
    <rect x="154" y="128" width="14" height="86" fill="${ribbon}" stroke="${INK}" stroke-width="2.4"/>
    <rect x="118" y="164" width="86" height="12" fill="${ribbon}" stroke="${INK}" stroke-width="2.4"/>
    ${smallBow(161, 118, "#C44536", mode, 0.55)}
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Holiday sleigh paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function pineCone(mode, side) {
  const cone = fill(mode, "#8B5A2B");
  const scale = fill(mode, "#A56A3A");
  const tip = fill(mode, "#2F7A58");
  const faceSvg = side === "front" ? face(180, 210, 1.05, mode) : "";
  const scales = [];
  const rows = [
    { y: 150, n: 3, r: 22, gap: 46 },
    { y: 196, n: 4, r: 24, gap: 44 },
    { y: 246, n: 4, r: 25, gap: 46 },
    { y: 298, n: 4, r: 24, gap: 44 },
    { y: 348, n: 3, r: 22, gap: 46 },
    { y: 392, n: 3, r: 18, gap: 40 },
  ];
  for (const row of rows) {
    const start = 180 - ((row.n - 1) * row.gap) / 2;
    for (let i = 0; i < row.n; i++) {
      scales.push(`<ellipse cx="${start + i * row.gap}" cy="${row.y}" rx="${row.r}" ry="${row.r * 0.78}" fill="${scale}" stroke="${INK}" stroke-width="3"/>`);
    }
  }
  const inner = `
    <path d="M180 70 C250 90 292 170 292 260 C292 370 240 450 180 450 C120 450 68 370 68 260 C68 170 110 90 180 70 Z" fill="${cone}" stroke="${INK}" stroke-width="5"/>
    ${scales.join("\n")}
    <ellipse cx="158" cy="78" rx="14" ry="28" transform="rotate(-24 158 78)" fill="${tip}" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="202" cy="78" rx="14" ry="28" transform="rotate(24 202 78)" fill="${tip}" stroke="${INK}" stroke-width="3"/>
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Pine cone paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function holidayBow(mode, side) {
  const ribbon = fill(mode, "#C44536");
  const knot = fill(mode, "#9E2F24");
  const faceSvg = side === "front" ? face(180, 200, 1.05, mode) : "";
  const inner = `
    <path d="M180 200 C120 80 20 90 36 200 C48 280 130 260 180 210 Z" fill="${ribbon}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M180 200 C240 80 340 90 324 200 C312 280 230 260 180 210 Z" fill="${ribbon}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M160 230 L86 430 L150 390 L180 250 Z" fill="${ribbon}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M200 230 L274 430 L210 390 L180 250 Z" fill="${ribbon}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="180" cy="210" rx="52" ry="48" fill="${knot}" stroke="${INK}" stroke-width="5"/>
    ${glint(86, 160, 16, mode)}
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Holiday bow paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function polarBear(mode, side) {
  const fur = fill(mode, "#FFFBFF");
  const scarf = fill(mode, "#C44536");
  const scarfDark = fill(mode, "#9E2F24");
  const nose = fill(mode, "#2A241C");
  const innerEar = fill(mode, "#F4A8A0");
  const faceSvg = side === "front" ? `
    ${face(180, 200, 1.12, mode)}
    <ellipse cx="180" cy="216" rx="11" ry="8" fill="${nose}" stroke="${INK}" stroke-width="2.4"/>
    ${mode === "color" ? `<circle cx="176" cy="213" r="2.2" fill="#fff" opacity="0.85"/>` : ""}
  ` : "";
  const inner = `
    <circle cx="112" cy="128" r="28" fill="${fur}" stroke="${INK}" stroke-width="4.5"/>
    <circle cx="248" cy="128" r="28" fill="${fur}" stroke="${INK}" stroke-width="4.5"/>
    <circle cx="112" cy="130" r="12" fill="${innerEar}" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="248" cy="130" r="12" fill="${innerEar}" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="180" cy="196" r="92" fill="${fur}" stroke="${INK}" stroke-width="5"/>
    <circle cx="180" cy="360" r="112" fill="${fur}" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="78" cy="360" rx="28" ry="36" fill="${fur}" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="282" cy="360" rx="28" ry="36" fill="${fur}" stroke="${INK}" stroke-width="4"/>
    <path d="M104 268 C118 300 242 300 256 268 C250 314 110 314 104 268 Z" fill="${scarf}" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
    <path d="M210 292 L234 372 Q218 382 202 364 L198 300 Z" fill="${scarfDark}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Polar bear paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

function christmasLantern(mode, side) {
  const body = fill(mode, "#C44536");
  const roof = fill(mode, "#9E2F24");
  const frame = fill(mode, "#E8B84A");
  const glow = fill(mode, "#F3E29A");
  const handle = fill(mode, "#8B5A2B");
  const faceSvg = side === "front" ? face(180, 280, 1.05, mode) : "";
  const inner = `
    <path d="M180 48 C180 48 112 88 112 88 L112 110 H248 L248 88 Z" fill="none"/>
    <path d="M132 110 C132 52 228 52 228 110" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
    <path d="M132 110 C132 52 228 52 228 110" fill="none" stroke="${handle}" stroke-width="6" stroke-linecap="round"/>
    <path d="M64 128 L296 128 L270 186 L90 186 Z" fill="${roof}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <rect x="96" y="186" width="168" height="220" rx="10" fill="${body}" stroke="${INK}" stroke-width="5"/>
    <rect x="120" y="214" width="120" height="150" rx="10" fill="${glow}" stroke="${INK}" stroke-width="4"/>
    <path d="M180 214 V364 M120 289 H240" stroke="${frame}" stroke-width="${mode === "color" ? 8 : 4}"/>
    <rect x="88" y="400" width="184" height="28" rx="8" fill="${frame}" stroke="${INK}" stroke-width="4"/>
    ${holly(180, 150, 0.95, mode)}
    ${glint(144, 240, 12, mode)}
    ${faceSvg}
  `;
  return svgDoc(360, 500, `Christmas lantern paper squishy, ${side}, ${mode}`, wrapSide(360, side, inner));
}

export const paidDesigns = {
  "christmas-stocking": { title: "Christmas Stocking", width: 360, height: 500, draw: christmasStocking },
  "wrapped-gift": { title: "Wrapped Gift", width: 360, height: 500, draw: wrappedGift },
  "christmas-bell": { title: "Christmas Bell", width: 360, height: 500, draw: christmasBell },
  "christmas-ornament": { title: "Christmas Ornament", width: 360, height: 500, draw: christmasOrnament },
  "reindeer": { title: "Reindeer", width: 360, height: 500, draw: reindeer },
  "santa-hat": { title: "Santa Hat", width: 360, height: 500, draw: santaHat },
  "hot-cocoa-mug": { title: "Hot Cocoa Mug", width: 360, height: 500, draw: hotCocoaMug },
  "christmas-wreath": { title: "Christmas Wreath", width: 360, height: 500, draw: christmasWreath },
  "gingerbread-house": { title: "Gingerbread House", width: 360, height: 500, draw: gingerbreadHouse },
  "christmas-star": { title: "Christmas Star", width: 360, height: 500, draw: christmasStar },
  "holiday-penguin": { title: "Holiday Penguin", width: 360, height: 500, draw: holidayPenguin },
  "christmas-pudding": { title: "Christmas Pudding", width: 360, height: 500, draw: christmasPudding },
  "snowflake": { title: "Snowflake", width: 360, height: 500, draw: snowflake },
  "christmas-mitten": { title: "Christmas Mitten", width: 360, height: 500, draw: christmasMitten },
  "christmas-candle": { title: "Christmas Candle", width: 360, height: 500, draw: christmasCandle },
  "holiday-sleigh": { title: "Holiday Sleigh", width: 360, height: 500, draw: holidaySleigh },
  "pine-cone": { title: "Pine Cone", width: 360, height: 500, draw: pineCone },
  "holiday-bow": { title: "Holiday Bow", width: 360, height: 500, draw: holidayBow },
  "polar-bear": { title: "Polar Bear", width: 360, height: 500, draw: polarBear },
  "christmas-lantern": { title: "Christmas Lantern", width: 360, height: 500, draw: christmasLantern },
};

export function paidPieceSvg(slug, mode, side) {
  return paidDesigns[slug].draw(mode, side);
}
