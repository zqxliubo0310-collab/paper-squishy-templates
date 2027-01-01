import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const origin = "https://papersquishytemplates.com";

async function readCatalog() {
  const files = [
    path.join(root, "src/data/templates.ts"),
    path.join(root, "src/data/templates-extra.ts"),
  ];
  const entries = [];
  const seen = new Set();
  for (const file of files) {
    const text = await readFile(file, "utf8");
    const re = /slug:\s*"([^"]+)",\s*\n\s*category:\s*"([^"]+)"/g;
    for (const match of text.matchAll(re)) {
      if (seen.has(match[1])) continue;
      seen.add(match[1]);
      entries.push({ slug: match[1], category: match[2] });
    }
  }
  return entries;
}

const catalog = await readCatalog();
const downloadDirs = new Set(await readdir(path.join(root, "public/downloads")));
const headers = [
  {
    source: "/(.*)\\.pdf",
    headers: [{ key: "X-Robots-Tag", value: "noindex" }],
  },
];

for (const item of catalog) {
  if (!downloadDirs.has(item.slug)) {
    throw new Error(`missing download folder for ${item.slug}`);
  }
  headers.push({
    source: `/downloads/${item.slug}/(.*)`,
    headers: [
      { key: "X-Robots-Tag", value: "noindex" },
      {
        key: "Link",
        value: `<${origin}/templates/${item.category}/${item.slug}/>; rel="canonical"`,
      },
    ],
  });
}

await writeFile(
  path.join(root, "vercel.json"),
  `${JSON.stringify({ headers }, null, 2)}\n`,
);
console.log(`wrote vercel.json with ${catalog.length} PDF canonical mappings`);
