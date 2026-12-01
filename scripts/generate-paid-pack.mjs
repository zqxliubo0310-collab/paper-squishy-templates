import { mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import puppeteer from "puppeteer-core";
import { paidDesigns, paidPieceSvg } from "./paid-artwork.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");
const defaultOut = path.resolve(root, "..", "paid-pack");
const outDir = path.resolve(process.env.PAID_PACK_DIR || defaultOut);
const packName = "christmas-complete-pack";
const packDir = path.join(outDir, packName);
const tmpDir = path.join(__dirname, ".tmp-paid");
const chrome = process.env.CHROME_PATH || "/usr/bin/google-chrome";
const previewPublicDir = path.join(publicDir, "images", "pack-previews");

const slugs = Object.keys(paidDesigns);
const modes = ["color", "coloring"];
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
      <div class="fine">Christmas Complete Pack · Paper Squishy Templates · For personal, family and classroom use. Please do not resell the files. This is a paper craft, not a foam toy.</div>
    </footer>
  </div>
</body>
</html>`;
}

function previewHtml(title, front, back, { watermark = false, compact = false } = {}) {
  const mark = watermark
    ? `<div class="marks" aria-hidden="true">${Array.from({ length: 8 }, () => "<span>PREVIEW</span>").join("")}</div>`
    : "";
  const size = compact
    ? { wrap: "720px", height: "540px", art: "240px", pad: "18px 20px 14px", gap: "28px", radius: "22px" }
    : { wrap: "1200px", height: "900px", art: "420px", pad: "36px 40px 28px", gap: "56px", radius: "36px" };
  return `<!doctype html>
<html><head><meta charset="utf-8"><style>
  html, body { margin: 0; background: #f3eadc; }
  .wrap {
    position: relative;
    width: ${size.wrap}; height: ${size.height};
    display: flex; align-items: center; justify-content: center; gap: ${size.gap};
    background:
      radial-gradient(circle at 20% 20%, #fff6e8, transparent 40%),
      #f3eadc;
    overflow: hidden;
  }
  .card {
    background: #fffaf3;
    border: 2px solid #e4d5c1;
    border-radius: ${size.radius};
    padding: ${size.pad};
    box-shadow: 0 18px 40px rgba(42,36,28,.08);
  }
  .art { width: ${size.art}; height: calc(${size.art} * 1.24); display: flex; align-items: center; justify-content: center; }
  svg { max-width: 100%; max-height: 100%; }
  .label { text-align: center; font-family: "Segoe UI", Arial, sans-serif; font-weight: 700; color: #2a241c; margin-top: 8px; letter-spacing: .08em; text-transform: uppercase; font-size: ${compact ? "11px" : "14px"}; }
  .marks {
    position: absolute; inset: 0; pointer-events: none;
    display: flex; flex-wrap: wrap; align-content: space-around; justify-content: space-around;
    gap: 24px; padding: 24px; opacity: 0.28;
  }
  .marks span {
    font-family: "Segoe UI", Arial, sans-serif;
    font-weight: 800; letter-spacing: 0.14em;
    color: #2a241c; border: 4px solid #2a241c;
    padding: 4px 14px; transform: rotate(-24deg);
    font-size: ${compact ? "22px" : "36px"};
  }
</style></head>
<body>
  <div class="wrap">
    <div class="card">
      <div class="art">${front}</div>
      <div class="label">Front</div>
    </div>
    <div class="card">
      <div class="art">${back}</div>
      <div class="label">Back</div>
    </div>
    ${mark}
  </div>
</body></html>`;
}

function overviewHtml(items) {
  const cards = items
    .map(
      ({ title, front }) => `<div class="card">
        <div class="art">${front}</div>
        <div class="label">${title}</div>
      </div>`,
    )
    .join("");
  return `<!doctype html>
<html><head><meta charset="utf-8"><style>
  html, body { margin: 0; background: #f3eadc; }
  .wrap {
    position: relative;
    width: 1600px; height: 1280px;
    padding: 40px 48px 40px;
    background:
      radial-gradient(circle at 20% 10%, #fff6e8, transparent 36%),
      #f3eadc;
    font-family: "Segoe UI", Arial, sans-serif;
    color: #2a241c;
    box-sizing: border-box;
  }
  h1 { margin: 0 0 8px; font-size: 42px; letter-spacing: -0.04em; }
  p { margin: 0 0 24px; color: #6d6358; font-size: 20px; }
  .grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 22px; }
  .card { background: #fffaf3; border: 2px solid #e4d5c1; border-radius: 24px; padding: 16px 12px 12px; }
  .art { height: 210px; display: flex; align-items: center; justify-content: center; }
  svg { max-width: 100%; max-height: 100%; }
  .label { text-align: center; font-weight: 700; font-size: 13px; margin-top: 6px; }
  .marks {
    position: absolute; inset: 0; pointer-events: none;
    display: flex; flex-wrap: wrap; align-content: space-around; justify-content: space-around;
    gap: 40px; padding: 40px; opacity: 0.22;
  }
  .marks span {
    font-weight: 800; letter-spacing: 0.14em;
    color: #2a241c; border: 5px solid #2a241c;
    padding: 6px 18px; transform: rotate(-24deg); font-size: 42px;
  }
</style></head>
<body>
  <div class="wrap">
    <h1>Christmas Complete Pack</h1>
    <p>20 original paper squishy templates · preview only</p>
    <div class="grid">${cards}</div>
    <div class="marks" aria-hidden="true">${Array.from({ length: 12 }, () => "<span>PREVIEW</span>").join("")}</div>
  </div>
</body></html>`;
}

function packReadme(titles) {
  const list = titles.map((name, i) => `  ${i + 1}. ${name}`).join("\n");
  return `Christmas Complete Pack
Paper Squishy Templates

20 original Christmas paper squishy templates.

What's included
${list}

Each template has:
- A matching front and a mirrored back
- A color version and a coloring version
- PDFs for A4 and US Letter

The five free Christmas templates on the website are not part of this pack.

How to print
- Print at 100% / Actual size. Turn off Fit to page.
- Use the A4 or US Letter file that matches the paper in your printer.
- Check the 50 mm scale bar with a ruler before you cut.

How to make a paper squishy
1. Print the PDF, then color it if you picked the coloring version.
2. Optional: cover the printed side with clear packing tape.
3. Cut out the front and the back along the solid outer line.
4. Place the pieces back to back, pictures facing out. Tape around the edge and leave a small gap.
5. Stuff it lightly with tissue, cotton, or bits of a clean plastic bag. Don't pack it tight.
6. Tape the gap shut and squish.

Plain printer paper works better than cardstock.

License
For personal, family, and classroom use. Please do not resell or share the files as a product.
The drawings are original and do not use trademarked characters.

This is a paper craft, not a foam toy. Grown-ups should help with scissors, and stuffing should stay away from children under 3.
`;
}

function stripSvgHeader(svg) {
  return svg.replace(/<\?xml[^>]*>\s*/, "");
}

async function main() {
  await rm(tmpDir, { recursive: true, force: true });
  await rm(packDir, { recursive: true, force: true });
  await mkdir(tmpDir, { recursive: true });
  await mkdir(packDir, { recursive: true });
  await mkdir(previewPublicDir, { recursive: true });

  const titles = slugs.map((slug) => paidDesigns[slug].title);
  await writeFile(path.join(packDir, "README.txt"), packReadme(titles));

  for (const slug of slugs) {
    const folder = path.join(packDir, slug);
    await mkdir(path.join(folder, "svg"), { recursive: true });
    for (const mode of modes) {
      for (const side of ["front", "back"]) {
        const svg = paidPieceSvg(slug, mode, side);
        await writeFile(path.join(folder, "svg", `${side}-${mode}.svg`), svg);
      }
    }
  }

  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu", "--font-render-hinting=none"],
  });

  try {
    const overviewItems = [];

    for (const slug of slugs) {
      const { title } = paidDesigns[slug];
      const frontColor = stripSvgHeader(paidPieceSvg(slug, "color", "front"));
      const backColor = stripSvgHeader(paidPieceSvg(slug, "color", "back"));
      overviewItems.push({ title, front: frontColor });

      const previewPath = path.join(tmpDir, `${slug}-preview.html`);
      await writeFile(previewPath, previewHtml(title, frontColor, backColor, { watermark: true, compact: true }));
      const previewPage = await browser.newPage();
      await previewPage.setViewport({ width: 720, height: 540, deviceScaleFactor: 1 });
      await previewPage.goto(`file://${previewPath}`, { waitUntil: "load" });
      await previewPage.screenshot({
        path: path.join(previewPublicDir, `${slug}.png`),
        type: "png",
      });
      await previewPage.close();
      console.log("preview", slug);

      for (const mode of modes) {
        for (const paper of papers) {
          const html = printPageHtml({
            title,
            mode,
            paper,
            front: stripSvgHeader(paidPieceSvg(slug, mode, "front")),
            back: stripSvgHeader(paidPieceSvg(slug, mode, "back")),
          });
          const htmlPath = path.join(tmpDir, `${slug}-${mode}-${paper.id}.html`);
          const pdfPath = path.join(packDir, slug, `${slug}-${mode}-${paper.id}.pdf`);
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
          console.log("wrote", path.relative(outDir, pdfPath));
        }
      }
    }

    const overviewPath = path.join(tmpDir, "overview.html");
    await writeFile(overviewPath, overviewHtml(overviewItems));
    const overviewPage = await browser.newPage();
    await overviewPage.setViewport({ width: 1600, height: 1280, deviceScaleFactor: 1 });
    await overviewPage.goto(`file://${overviewPath}`, { waitUntil: "load" });
    await overviewPage.screenshot({
      path: path.join(previewPublicDir, "pack-overview.png"),
      type: "png",
    });
    await overviewPage.close();
    console.log("preview pack-overview");
  } finally {
    await browser.close();
  }

  const zipPath = path.join(outDir, `${packName}.zip`);
  await rm(zipPath, { force: true });
  execFileSync("python3", ["-m", "zipfile", "-c", zipPath, packName], { cwd: outDir });
  console.log("zip", zipPath);

  const manifest = {
    name: "Christmas Complete Pack",
    templates: slugs.map((slug) => paidDesigns[slug].title),
    generatedAt: new Date().toISOString(),
    outputDir: packDir,
    zip: zipPath,
    note: "This folder and zip must not be copied into public/ or dist/. They are the paid deliverable.",
  };
  await writeFile(path.join(outDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
