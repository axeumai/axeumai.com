// Build guard (CTOoc seat, 2026-12-22, from the Jim Fan axeumai.com review of 2026-12-03).
// axeumai.com deploys to Vercel. Nitro's default preset in this stack is cloudflare-module, which emits a
// Worker bundle Vercel cannot run: if `nitro: { preset: "vercel" }` is ever dropped from vite.config.ts the
// build still succeeds and the site goes dark with no obvious error. This fails the build instead.
// Usage: node scripts/check-nitro-preset.mjs [path-to-vite-config]
import { readFileSync } from "node:fs";

const file = process.argv[2] ?? "vite.config.ts";
const code = readFileSync(file, "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .split("\n")
  .filter((l) => !l.trim().startsWith("//"))
  .join("\n");

if (!/nitro\s*:\s*\{[^}]*preset\s*:\s*["']vercel["']/.test(code)) {
  console.error(`check-nitro-preset: ${file} no longer sets nitro: { preset: "vercel" }.`);
  console.error("Without it the build emits a Cloudflare Worker that Vercel cannot run. Restore the pin.");
  process.exit(1);
}
console.log(`check-nitro-preset: ok (${file} pins nitro preset "vercel")`);
