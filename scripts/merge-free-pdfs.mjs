// Build the two-page free PDFs the pages link to: page 1 color, page 2 coloring,
// one file per paper size. Source pages come from generate-pdfs.mjs, so run that
// first if the artwork changed. The four single-page files are left in place on
// purpose; outside links may still point at them.
//
// Needs pdfunite (poppler-utils). Usage: node scripts/merge-free-pdfs.mjs
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const downloads = path.join(root, "public", "downloads");

for (const slug of readdirSync(downloads, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)) {
  for (const paper of ["a4", "letter"]) {
    const dir = path.join(downloads, slug);
    const out = path.join(dir, `${slug}-${paper}.pdf`);
    execFileSync("pdfunite", [
      path.join(dir, `${slug}-color-${paper}.pdf`),
      path.join(dir, `${slug}-coloring-${paper}.pdf`),
      out,
    ]);
    const info = execFileSync("pdfinfo", [out], { encoding: "utf8" });
    const pages = info.match(/^Pages:\s+(\d+)/m)?.[1];
    const size = info.match(/^Page size:\s+(.+)$/m)?.[1];
    if (pages !== "2") throw new Error(`${out} has ${pages} pages, expected 2`);
    console.log(`${slug}-${paper}.pdf  ${pages} pages  ${size}`);
  }
}
