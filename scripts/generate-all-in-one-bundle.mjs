import { mkdir, writeFile, readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { crc32 } from "node:zlib";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const packName = "paper-squishy-120-all-in-one-bundle";
const generatedDir = path.join(root, ".generated");
const outDir = path.resolve(process.env.ALL_IN_ONE_PACK_DIR || generatedDir);
const zipPath = path.join(outDir, `${packName}.zip`);

const CATEGORY_FOLDERS = {
  food: "Food",
  animal: "Animal",
  christmas: "Christmas",
  halloween: "Halloween",
  fruit: "Fruit",
  cute: "Cute",
  school: "School",
};

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function readCatalog() {
  const files = [
    path.join(root, "src/data/templates.ts"),
    path.join(root, "src/data/templates-extra.ts"),
  ];
  const entries = [];
  const seen = new Set();
  for (const file of files) {
    const text = await readFile(file, "utf8");
    const re = /slug:\s*"([^"]+)",\s*\n\s*category:\s*"([^"]+)"[\s\S]*?name:\s*"([^"]+)"/g;
    for (const match of text.matchAll(re)) {
      if (seen.has(match[1])) continue;
      seen.add(match[1]);
      entries.push({ slug: match[1], category: match[2], name: match[3] });
    }
  }
  return entries;
}

function readmeText(entries) {
  const byCategory = new Map();
  for (const entry of entries) {
    const folder = CATEGORY_FOLDERS[entry.category] ?? entry.category;
    const list = byCategory.get(folder) ?? [];
    list.push(entry.name);
    byCategory.set(folder, list);
  }
  const sections = [...byCategory.entries()]
    .map(([folder, names]) => `${folder} (${names.length})\n${names.map((name, i) => `  ${i + 1}. ${name}`).join("\n")}`)
    .join("\n\n");
  return `Paper Squishy 120 Templates All-in-One Bundle
Paper Squishy Templates

All 120 free printable templates in one ZIP, organized by category.

What's included
Each template has a two-page PDF for A4 and a two-page PDF for US Letter.
Page 1 is the color version. Page 2 is the matching coloring page.
That is 240 PDFs in total.

${sections}

How to print
- Print at 100% / Actual size. Turn off Fit to page.
- Use the A4 or US Letter file that matches the paper in your printer.
- Check the 50 mm scale bar with a ruler before you cut.

License
For personal, family, and classroom use. Please do not resell or share the files as a product.
The same PDFs stay free to download one template at a time on the website.
This ZIP is a convenience pack so you do not have to click through 120 pages.
`;
}

function dosDateTime(date = new Date()) {
  const year = Math.max(date.getFullYear(), 1980);
  return {
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2),
    date: ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate(),
  };
}

function buildStoreZip(entries) {
  const { time, date } = dosDateTime();
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const entry of entries) {
    const name = Buffer.from(entry.name.replaceAll("\\", "/"), "utf8");
    const data = entry.data;
    const crc = crc32(data) >>> 0;
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(date, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    const localFull = Buffer.concat([local, name, data]);
    locals.push(localFull);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(time, 12);
    central.writeUInt16LE(date, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centrals.push(Buffer.concat([central, name]));
    offset += localFull.length;
  }
  const centralDir = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralDir.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);
  return Buffer.concat([...locals, centralDir, end]);
}

const BUNDLE_EXCLUDED_SLUGS = new Set([
  "blueberry-butter",
  "gold-butter",
  "honey-butter",
  "lavender-butter",
  "peach-butter",
  "garlic-herb-butter",
]);

async function main() {
  const catalog = (await readCatalog()).filter((item) => !BUNDLE_EXCLUDED_SLUGS.has(item.slug));
  if (catalog.length !== 120) {
    throw new Error(`expected 120 templates, found ${catalog.length}`);
  }
  const entries = [{ name: "README.txt", data: Buffer.from(readmeText(catalog), "utf8") }];
  for (const item of catalog) {
    const folder = CATEGORY_FOLDERS[item.category];
    if (!folder) throw new Error(`unknown category ${item.category} for ${item.slug}`);
    for (const paper of ["a4", "letter"]) {
      const pdfPath = path.join(root, "public/downloads", item.slug, `${item.slug}-${paper}.pdf`);
      if (!(await exists(pdfPath))) throw new Error(`missing ${pdfPath}`);
      entries.push({
        name: `${folder}/${item.slug}/${item.slug}-${paper}.pdf`,
        data: await readFile(pdfPath),
      });
    }
  }
  await mkdir(outDir, { recursive: true });
  const zip = buildStoreZip(entries);
  await writeFile(zipPath, zip);
  const manifest = {
    name: "Paper Squishy 120 Templates All-in-One Bundle",
    templates: catalog.length,
    pdfs: catalog.length * 2,
    zip: zipPath,
    bytes: zip.byteLength,
    generatedAt: new Date().toISOString(),
    note: "Upload this ZIP as a private Vercel Blob at paid-packs/paper-squishy-120-all-in-one-bundle.zip. Do not copy it into public/.",
  };
  await writeFile(path.join(outDir, "all-in-one-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log("zip", zipPath, `${(zip.byteLength / 1024 / 1024).toFixed(2)} MB`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
