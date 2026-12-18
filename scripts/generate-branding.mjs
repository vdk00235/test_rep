// Optional local asset regeneration. Production builds do not launch a browser.
import { readFile, writeFile, copyFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { seoLanguages } from "../src/seo/model.ts";
const root = new URL("../", import.meta.url);
const pub = new URL("public/", root);
const read = file => readFile(new URL(file, root), "utf8");

// Rasterize the actual SVG. No replacement mark, remote fonts or generated logo.
const svg = await read("public/mark.svg");
await copyFile(new URL("mark.svg", pub), new URL("favicon.svg", pub));
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const [name, size] of [["favicon-16x16.png", 16], ["favicon-32x32.png", 32], ["apple-touch-icon.png", 180], ["android-chrome-192x192.png", 192], ["android-chrome-512x512.png", 512]]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>html,body{margin:0;width:100%;height:100%}svg{width:100%;height:100%;display:block}</style>${svg}`);
    await page.screenshot({ path: fileURLToPath(new URL(name, pub)), omitBackground: true });
  }
  // ICO directory with two PNG-backed frames; supported by modern browsers.
  const pngs = await Promise.all([16, 32].map(size => readFile(new URL(`favicon-${size}x${size}.png`, pub))));
  const header = Buffer.alloc(6 + 16 * pngs.length); header.writeUInt16LE(1, 2); header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach((png, i) => { const at = 6 + i * 16, size = [16, 32][i]; header[at] = size; header[at + 1] = size; header.writeUInt16LE(1, at + 4); header.writeUInt16LE(32, at + 6); header.writeUInt32LE(png.length, at + 8); header.writeUInt32LE(offset, at + 12); offset += png.length; });
  await writeFile(new URL("favicon.ico", pub), Buffer.concat([header, ...pngs]));
  for (const l of seoLanguages) {
    await page.setViewportSize({ width: 1200, height: 630 });
    const title = { ar: "خدمات السوشيال ميديا", fr: "Services de réseaux sociaux", en: "Social media services" }[l];
    await page.setContent(`<html lang="${l}" dir="${l === "ar" ? "rtl" : "ltr"}"><style>html,body{margin:0;width:1200px;height:630px}body{box-sizing:border-box;padding:85px;background:#fff8f1;color:#231910;font:40px Arial;display:flex;align-items:center;gap:65px}svg{width:210px;height:210px;flex-shrink:0}h1{font-size:88px;margin:0 0 24px}p{margin:0 0 28px}small{color:#71300f}</style>${svg}<div><h1>RSHQ</h1><p>${title}</p><small>rshqiq.com</small></div></html>`);
    await page.screenshot({ path: fileURLToPath(new URL(`og-${l}.png`, pub)) });
  }
} finally { await browser.close(); }
console.log("Branding assets regenerated in public/. Commit the generated SVG, ICO and PNG files with the source change.");
