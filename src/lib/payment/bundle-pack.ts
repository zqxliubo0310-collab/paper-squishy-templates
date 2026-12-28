import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { BUNDLE_ZIP_FILENAME } from "../../data/all-in-one-bundle";
import { buildStoreZip, type ZipEntry } from "./zip";

const CATEGORY_FOLDERS: Record<string, string> = {
  food: "Food",
  animal: "Animal",
  christmas: "Christmas",
  halloween: "Halloween",
  fruit: "Fruit",
  cute: "Cute",
  school: "School",
};

export const GENERATED_BUNDLE_ZIP = path.join(".generated", BUNDLE_ZIP_FILENAME);

function repoRoot(): string {
  return process.cwd();
}

async function exists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function readCatalogEntries(root = repoRoot()): Promise<Array<{ slug: string; category: string; name: string }>> {
  const files = [
    path.join(root, "src/data/templates.ts"),
    path.join(root, "src/data/templates-extra.ts"),
  ];
  const entries: Array<{ slug: string; category: string; name: string }> = [];
  const seen = new Set<string>();
  for (const file of files) {
    if (!(await exists(file))) continue;
    const text = await readFile(file, "utf8");
    const re = /slug:\s*"([^"]+)",\s*\n\s*category:\s*"([^"]+)"[\s\S]*?name:\s*"([^"]+)"/g;
    for (const match of text.matchAll(re)) {
      const slug = match[1];
      if (seen.has(slug)) continue;
      seen.add(slug);
      entries.push({ slug, category: match[2], name: match[3] });
    }
  }
  return entries;
}

function readmeText(entries: Array<{ slug: string; category: string; name: string }>): string {
  const byCategory = new Map<string, string[]>();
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

How to make a paper squishy
1. Print the PDF, then color it if you picked page 2.
2. Optional: cover the printed side with clear packing tape.
3. Cut out the front and the back along the solid outer line.
4. Place the pieces back to back, pictures facing out. Tape around the edge and leave a small gap.
5. Stuff it lightly with tissue, cotton, or bits of a clean plastic bag. Don't pack it tight.
6. Tape the gap shut and squish.

License
For personal, family, and classroom use. Please do not resell or share the files as a product.
The same PDFs stay free to download one template at a time on the website.
This ZIP is a convenience pack so you do not have to click through 120 pages.

This is a paper craft, not a foam toy. Grown-ups should help with scissors, and stuffing should stay away from children under 3.
`;
}

const BUNDLE_EXCLUDED_SLUGS = new Set([
  "blueberry-butter",
  "gold-butter",
  "honey-butter",
  "lavender-butter",
  "peach-butter",
  "garlic-herb-butter",
]);

export async function collectBundleZipEntries(root = repoRoot()): Promise<ZipEntry[]> {
  const catalog = (await readCatalogEntries(root)).filter((item) => !BUNDLE_EXCLUDED_SLUGS.has(item.slug));
  if (catalog.length !== 120) {
    throw new Error(`expected 120 templates, found ${catalog.length}`);
  }
  const entries: ZipEntry[] = [
    { name: "README.txt", data: Buffer.from(readmeText(catalog), "utf8") },
  ];
  for (const item of catalog) {
    const folder = CATEGORY_FOLDERS[item.category];
    if (!folder) throw new Error(`unknown category ${item.category} for ${item.slug}`);
    for (const paper of ["a4", "letter"] as const) {
      const pdfPath = path.join(root, "public/downloads", item.slug, `${item.slug}-${paper}.pdf`);
      const data = await readFile(pdfPath);
      entries.push({
        name: `${folder}/${item.slug}/${item.slug}-${paper}.pdf`,
        data,
      });
    }
  }
  return entries;
}

export async function buildAllInOneBundleZip(root = repoRoot()): Promise<Buffer> {
  return buildStoreZip(await collectBundleZipEntries(root));
}

export async function readGeneratedBundleZip(root = repoRoot()): Promise<Buffer | null> {
  const candidates = [
    process.env.ALL_IN_ONE_PACK_PATH,
    path.join(root, GENERATED_BUNDLE_ZIP),
    path.join(root, "..", "paid-pack", BUNDLE_ZIP_FILENAME),
  ].filter((value): value is string => Boolean(value && value.trim()));
  for (const candidate of candidates) {
    const resolved = path.resolve(candidate);
    if (await exists(resolved)) return readFile(resolved);
  }
  return null;
}

export async function loadAllInOneBundleZip(root = repoRoot()): Promise<Buffer | null> {
  const generated = await readGeneratedBundleZip(root);
  if (generated) return generated;
  try {
    return await buildAllInOneBundleZip(root);
  } catch {
    return null;
  }
}
