import { mkdir, writeFile, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { designs as originalDesigns, pieceSvg as originalPieceSvg } from "./artwork.mjs";
import { newDesigns, newPieceSvg } from "./artwork-new.mjs";

const designs = { ...originalDesigns, ...newDesigns };
function pieceSvg(slug, mode, side) {
  return originalDesigns[slug] ? originalPieceSvg(slug, mode, side) : newPieceSvg(slug, mode, side);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");
const tmpDir = path.join(__dirname, ".tmp");
const chrome = process.env.CHROME_PATH || "/usr/bin/google-chrome";

const slugs = process.env.SLUGS
  ? process.env.SLUGS.split(",").map((slug) => slug.trim()).filter(Boolean)
  : Object.keys(designs);
const modes = ["color", "coloring"];
const sides = ["front", "back"];
const papers = [
  { id: "a4", label: "A4", css: "A4", width: "210mm", height: "297mm" },
  { id: "letter", label: "US Letter", css: "Letter", width: "8.5in", height: "11in" },
];

function printPageHtml({ title, mode, paper, front, back }) {
  const modeLabel = mode === "color" ? "Color" : "Coloring";
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <title>${title} — ${modeLabel} (${paper.label})</title>
  <style>
    @page { size: ${paper.css}; margin: 0; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: ${paper.width};
      height: ${paper.height};
      background: #fff;
      color: #2a241c;
      font-family: "Avenir Next", "Segoe UI", "Helvetica Neue", Arial, sans-serif;
    }
    .sheet {
      width: ${paper.width};
      height: ${paper.height};
      padding: 12mm 14mm 11mm;
      display: flex;
      flex-direction: column;
    }
    header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8mm;
      border-bottom: 0.4mm solid #2a241c;
      padding-bottom: 3mm;
      margin-bottom: 6mm;
    }
    h1 {
      font-size: 16pt;
      margin: 0;
      letter-spacing: -0.02em;
    }
    .note {
      font-size: 8.5pt;
      text-align: right;
      max-width: 90mm;
      line-height: 1.35;
    }
    .pieces {
      flex: 1;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8mm;
      min-height: 0;
    }
    .piece {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 0;
    }
    .art {
      width: 100%;
      max-height: 195mm;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .art svg {
      width: auto;
      height: auto;
      max-width: 100%;
      max-height: 195mm;
    }
    .caption {
      margin-top: 3mm;
      font-size: 9pt;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    footer {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 8mm;
      margin-top: 5mm;
      padding-top: 3mm;
      border-top: 0.4mm solid #2a241c;
    }
    .scale-wrap { display: flex; flex-direction: column; gap: 1.5mm; }
    .scale-bar {
      width: 50mm;
      height: 3.2mm;
      background: repeating-linear-gradient(
        90deg,
        #2a241c 0 10mm,
        #fff 10mm 20mm
      );
      border: 0.35mm solid #2a241c;
    }
    .scale-label { font-size: 8pt; font-weight: 600; }
    .fine {
      font-size: 7.5pt;
      line-height: 1.4;
      max-width: 110mm;
      text-align: right;
    }
  </style>
</head>
<body>
  <div class="sheet">
    <header>
      <h1>${title} — ${modeLabel}</h1>
      <div class="note">Print at 100% / Actual size. Turn off Fit to page. Cut along the solid outer line.</div>
    </header>
    <div class="pieces">
      <div class="piece">
        <div class="art">${front}</div>
        <div class="caption">Front</div>
      </div>
      <div class="piece">
        <div class="art">${back}</div>
        <div class="caption">Back</div>
      </div>
    </div>
    <footer>
      <div class="scale-wrap">
        <div class="scale-bar"></div>
        <div class="scale-label">50 mm &nbsp;·&nbsp; 5 cm</div>
      </div>
      <div class="fine">Free template · Paper Squishy Templates · For personal, family and classroom use. Please do not resell the files. This is a paper craft, not a foam toy.</div>
    </footer>
  </div>
</body>
</html>`;
}

function previewHtml(slug, title, front, back) {
  return `<!doctype html>
<html><head><meta charset="utf-8"><style>
  html, body { margin: 0; background: #f3eadc; }
  .wrap {
    width: 1200px; height: 900px;
    display: flex; align-items: center; justify-content: center; gap: 56px;
    background:
      radial-gradient(circle at 20% 20%, #fff6e8, transparent 40%),
      #f3eadc;
  }
  .card {
    background: #fffaf3;
    border: 2px solid #e4d5c1;
    border-radius: 36px;
    padding: 36px 40px 28px;
    box-shadow: 0 18px 40px rgba(42,36,28,.08);
  }
  .art { width: 420px; height: 520px; display: flex; align-items: center; justify-content: center; }
  .art.wide { width: 520px; height: 360px; }
  svg { max-width: 100%; max-height: 100%; }
  .label { text-align: center; font-family: "Segoe UI", Arial, sans-serif; font-weight: 700; color: #2a241c; margin-top: 8px; letter-spacing: .08em; text-transform: uppercase; font-size: 14px; }
</style></head>
<body>
  <div class="wrap">
    <div class="card">
      <div class="art ${designs[slug].width > designs[slug].height ? "wide" : ""}">${front}</div>
      <div class="label">Front</div>
    </div>
    <div class="card">
      <div class="art ${designs[slug].width > designs[slug].height ? "wide" : ""}">${back}</div>
      <div class="label">Back</div>
    </div>
  </div>
</body></html>`;
}

function stripSvgHeader(svg) {
  return svg.replace(/<\?xml[^>]*>\s*/, "");
}

async function main() {
  await rm(tmpDir, { recursive: true, force: true });
  await mkdir(tmpDir, { recursive: true });

  for (const slug of slugs) {
    if (!designs[slug]) throw new Error(`Unknown design: ${slug}`);
    await mkdir(path.join(publicDir, "templates", slug), { recursive: true });
    await mkdir(path.join(publicDir, "downloads", slug), { recursive: true });
    await mkdir(path.join(publicDir, "images", "previews"), { recursive: true });
    for (const mode of modes) {
      for (const side of sides) {
        const svg = pieceSvg(slug, mode, side);
        await writeFile(
          path.join(publicDir, "templates", slug, `${side}-${mode}.svg`),
          svg,
        );
      }
    }
  }

  if (process.env.SVG_ONLY === "1") {
    console.log(`wrote SVGs for ${slugs.length} designs`);
    return;
  }

  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu", "--font-render-hinting=none"],
  });

  try {
    for (const slug of slugs) {
      const { title } = designs[slug];
      const frontColor = stripSvgHeader(pieceSvg(slug, "color", "front"));
      const backColor = stripSvgHeader(pieceSvg(slug, "color", "back"));
      const previewPath = path.join(tmpDir, `${slug}-preview.html`);
      await writeFile(previewPath, previewHtml(slug, title, frontColor, backColor));
      const previewPage = await browser.newPage();
      await previewPage.setViewport({ width: 1200, height: 900, deviceScaleFactor: 2 });
      await previewPage.goto(`file://${previewPath}`, { waitUntil: "load" });
      await previewPage.screenshot({
        path: path.join(publicDir, "images", "previews", `${slug}.png`),
        type: "png",
      });
      await previewPage.close();

      for (const mode of modes) {
        for (const paper of papers) {
          const html = printPageHtml({
            title,
            mode,
            paper,
            front: stripSvgHeader(pieceSvg(slug, mode, "front")),
            back: stripSvgHeader(pieceSvg(slug, mode, "back")),
          });
          const htmlPath = path.join(tmpDir, `${slug}-${mode}-${paper.id}.html`);
          const pdfPath = path.join(
            publicDir,
            "downloads",
            slug,
            `${slug}-${mode}-${paper.id}.pdf`,
          );
          await writeFile(htmlPath, html);
          const page = await browser.newPage();
          await page.goto(`file://${htmlPath}`, { waitUntil: "load" });
          await page.pdf({
            path: pdfPath,
            format: paper.css,
            printBackground: true,
            preferCSSPageSize: true,
            margin: { top: 0, right: 0, bottom: 0, left: 0 },
          });
          await page.close();
          console.log("wrote", path.relative(root, pdfPath));
        }
      }

      for (const paper of papers) {
        const dir = path.join(publicDir, "downloads", slug);
        const out = path.join(dir, `${slug}-${paper.id}.pdf`);
        execFileSync("pdfunite", [
          path.join(dir, `${slug}-color-${paper.id}.pdf`),
          path.join(dir, `${slug}-coloring-${paper.id}.pdf`),
          out,
        ]);
        console.log("wrote", path.relative(root, out));
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
