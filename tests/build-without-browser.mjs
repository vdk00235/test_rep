import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { load } from "cheerio";
import { pages, seoLanguages } from "../src/seo/model.ts";

const guard = new URL("./helpers/browser-import-guard.mjs", import.meta.url).href;
assert.throws(() => execFileSync(process.execPath, ["--import", guard, "--input-type=module", "--eval", "await import('playwright')"], { stdio: "pipe" }), /Production build attempted to load browser tooling/);
// Exercise the complete production build while browser tooling cannot be imported.
for (const args of [["node_modules/typescript/bin/tsc"], ["node_modules/vite/bin/vite.js", "build"], ["scripts/build-seo.mjs"]]) {
  execFileSync(process.execPath, ["--import", guard, ...args], { stdio: "pipe", env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: "/not-installed-in-this-build" } });
}
for (const file of ["favicon.svg", "favicon.ico", "favicon-16x16.png", "favicon-32x32.png", "apple-touch-icon.png", "android-chrome-192x192.png", "android-chrome-512x512.png", "site.webmanifest", ...seoLanguages.map(l => `og-${l}.png`)]) {
  assert.deepEqual(await readFile(`dist/${file}`), await readFile(`public/${file}`), file);
}
for (const key of Object.keys(pages)) for (const l of seoLanguages) {
  const $ = load(await readFile(`dist/${l}/${key}/index.html`, "utf8"));
  assert.equal($("title").text(), pages[key][l].title);
  assert.equal($("h1").length, 1);
}
const xml = load(await readFile("dist/sitemap.xml", "utf8"), { xml: true });
assert.equal(xml("url").length, Object.keys(pages).length * seoLanguages.length);
console.log("PASS: complete TypeScript/Vite/SEO build with Playwright imports blocked; all 33 localized pages, sitemap and unchanged branding assets present.");
