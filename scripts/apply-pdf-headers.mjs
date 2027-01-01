import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const configPath = path.join(root, ".vercel/output/config.json");
const vercelJson = JSON.parse(await readFile(path.join(root, "vercel.json"), "utf8"));
const config = JSON.parse(await readFile(configPath, "utf8"));

function sourceToSrc(source) {
  if (source === "/(.*)\\.pdf") return "^/(.*)\\.pdf$";
  const match = source.match(/^\/downloads\/([^/]+)\/\(\.\*\)$/);
  if (match) return `^/downloads/${match[1]}/(.*)$`;
  throw new Error(`unsupported header source: ${source}`);
}

const headerRoutes = (vercelJson.headers ?? []).map((entry) => ({
  src: sourceToSrc(entry.source),
  headers: Object.fromEntries(entry.headers.map((header) => [header.key, header.value])),
  continue: true,
}));

const routes = Array.isArray(config.routes) ? config.routes : [];
const filesystemIndex = routes.findIndex((route) => route.handle === "filesystem");
if (filesystemIndex === -1) {
  throw new Error("missing filesystem route in .vercel/output/config.json");
}

const alreadyApplied = routes.some((route) => route.src === "^/(.*)\\.pdf$" && route.headers?.["X-Robots-Tag"] === "noindex");
if (!alreadyApplied) {
  routes.splice(filesystemIndex, 0, ...headerRoutes);
  config.routes = routes;
  await writeFile(configPath, `${JSON.stringify(config, null, "\t")}\n`);
}

console.log(`applied ${headerRoutes.length} PDF header routes`);
