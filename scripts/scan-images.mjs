// Scans /public/images and writes src/data/image-manifest.json — the list of
// photos that actually exist. SmartImage only requests listed files, so
// missing photos show their placeholder without 404s in the terminal.
// Runs automatically before `npm run dev` and `npm run build`.
// After adding photos while the dev server is running: `npm run images`.
import { readdirSync, statSync, writeFileSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = process.cwd();
const dir = join(root, "public", "images");
const exts = /\.(jpe?g|png|webp|avif)$/i;
const found = [];

function walk(d) {
  if (!existsSync(d)) return;
  for (const name of readdirSync(d)) {
    const p = join(d, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (exts.test(name)) found.push("/" + relative(join(root, "public"), p).split(sep).join("/"));
  }
}
walk(dir);
found.sort();

writeFileSync(join(root, "src", "data", "image-manifest.json"), JSON.stringify(found, null, 2) + "\n");
console.log(`[images] ${found.length} photo(s) found in public/images`);
