// Fingerprint the production bundle, including Vite's hashed entry points.
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readdirSync("dist", { recursive: true })
  .filter((f) => f !== "sw.js" && statSync("dist/" + f).isFile())
  .sort();
const hash = createHash("sha256");
const worker = readFileSync("scripts/worker.js", "utf8");
hash.update(worker);
for (const file of files)
  hash.update(file).update(readFileSync("dist/" + file));
const urls = files.map((f) => "./" + f.replaceAll("\\", "/"));
writeFileSync(
  "dist/sw.js",
  'const version="' +
    hash.digest("hex").slice(0, 16) +
    '", files=' +
    JSON.stringify(urls) +
    ";\n" +
    worker,
);
