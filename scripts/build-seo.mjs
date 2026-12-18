import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import { pages, origin, seoLanguages, href, escapeHtml, contentHtml, graph } from "../src/seo/model.ts";
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const dist = new URL("dist/", root), pub = new URL("public/", root);
const read = (file) => readFile(new URL(file, root), "utf8");
const enabled = process.env.SEO_INDEXABLE !== "false";
const tag = (name, value, property = false) => `<meta ${property ? "property" : "name"}="${name}" content="${escapeHtml(value)}" data-seo>`;
let template = await read("dist/index.html");
template = template.replace(/<title>.*?<\/title>/s, "").replace(/<meta\s+name="robots"[^>]*>/, "");
template = template.replace(/<meta\s+name="(?:rshq-indexing|google-site-verification|msvalidate\.01)"[^>]*>/g, "");
if (!enabled) template = template.replace("</head>", '<meta name="rshq-indexing" content="disabled"></head>');
const verification = [["google-site-verification", process.env.SEO_GOOGLE_VERIFICATION], ["msvalidate.01", process.env.SEO_BING_VERIFICATION]].filter(([, value]) => value).map(([name, value]) => tag(name, value)).join("");
template = template.replace("</head>", verification + "</head>");
const styles = template.match(/<link[^>]+rel="stylesheet"[^>]*>/g)?.join("") || "";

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
const manifest = { id: "/", name: "RSHQ", short_name: "RSHQ", start_url: "/", scope: "/", display: "standalone", background_color: "#fff8f1", theme_color: "#ed4305", icons: [192, 512].map(size => ({ src: `/android-chrome-${size}x${size}.png`, sizes: `${size}x${size}`, type: "image/png", purpose: "any" })) };
await writeFile(new URL("site.webmanifest", pub), JSON.stringify(manifest, null, 2));
for (const file of ["favicon.svg", "favicon.ico", "favicon-16x16.png", "favicon-32x32.png", "apple-touch-icon.png", "android-chrome-192x192.png", "android-chrome-512x512.png", "site.webmanifest", ...seoLanguages.map(l => `og-${l}.png`)]) await copyFile(new URL(file, pub), new URL(file, dist));

const docs = JSON.parse(await read("public/docs.json"));
for (const [key, translations] of Object.entries(pages)) for (const l of seoLanguages) {
  const p = translations[l], url = origin + href(key, l);
  const alternates = [...seoLanguages, "x-default"].map(a => `<link rel="alternate" hreflang="${a}" href="${origin + href(key, a === "x-default" ? "ar" : a)}" data-seo>`).join("");
  const head = `<title>${escapeHtml(p.title)}</title>${tag("description", p.description)}${tag("robots", enabled ? "index, follow, max-image-preview:large" : "noindex, follow")}<link rel="canonical" href="${url}" data-seo>${alternates}` +
    Object.entries({ title: p.title, description: p.description, url, type: "website", site_name: "RSHQ", locale: { ar: "ar_TD", fr: "fr_TD", en: "en_US" }[l], image: `${origin}/og-${l}.png`, "image:width": "1200", "image:height": "630", "image:alt": "RSHQ" }).map(([k, v]) => tag("og:" + k, v, true)).join("") +
    seoLanguages.filter(a => a !== l).map(a => tag("og:locale:alternate", { ar: "ar_TD", fr: "fr_TD", en: "en_US" }[a], true)).join("") +
    Object.entries({ card: "summary_large_image", title: p.title, description: p.description, image: `${origin}/og-${l}.png`, "image:alt": "RSHQ" }).map(([k, v]) => tag("twitter:" + k, v)).join("") +
    `<script type="application/ld+json" data-seo>${JSON.stringify(graph(key, l)).replace(/</g, "\\u003c")}</script>`;
  const languages = seoLanguages.map(a => `<a href="${href(key, a)}" lang="${a}" hreflang="${a}">${{ ar: "العربية", fr: "Français", en: "English" }[a]}</a>`).join(" · ");
  // Public API documentation only; never serialize a browser session or keys.
  const apiDocs = key === "api" ? `<section class="card reading stack">${Object.entries(docs[l] || {}).filter(([k, v]) => typeof v === "string" && !["title", "baseValue"].includes(k)).map(([, v]) => `<p>${escapeHtml(v)}</p>`).join("")}</section>` : "";
  const content = `<header><a href="${href("services", l)}"><img src="/mark.svg" alt="RSHQ" width="48" height="48"></a><nav>${languages}</nav></header><main><h1>${escapeHtml(p.title)}</h1>${contentHtml(key, l)}${apiDocs}</main>`;
  const html = template.replace(/<html[^>]*>/, `<html lang="${l}" dir="${l === "ar" ? "rtl" : "ltr"}">`).replace("</head>", head + "</head>").replace('<div id="root"></div>', `<div id="root">${content}</div>`);
  const folder = new URL(`${l}/${key}/`, dist); await mkdir(folder, { recursive: true }); await writeFile(new URL("index.html", folder), html);
}

const urls = Object.keys(pages).flatMap(key => seoLanguages.map(l => `<url><loc>${origin + href(key, l)}</loc>${[...seoLanguages, "x-default"].map(a => `<xhtml:link rel="alternate" hreflang="${a}" href="${origin + href(key, a === "x-default" ? "ar" : a)}"/>`).join("")}</url>`));
const sitemap = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${enabled ? urls.join("") : ""}</urlset>`;
const robots = `User-agent: *\nAllow: /\n# Private pages use noindex and authentication, not robots disallow.\n${enabled ? `Sitemap: ${origin}/sitemap.xml\n` : ""}`;
const llms = `# RSHQ\n\n> RSHQ is a social media services catalog with account-based ordering, order tracking and balance management.\n\nThe public site is ${origin}. Arabic, French and English are available. Consult the current catalog for availability; do not infer delivery guarantees, prices or payment methods from archived pages. Private account data and checkout URLs are not public reference material.\n\n## Public references\n${Object.entries(pages).flatMap(([key, translations]) => seoLanguages.map(l => `- [${translations[l].title}](${origin + href(key, l)}): ${translations[l].description}`)).join("\n")}\n\nThis optional file is guidance, not an indexing protocol or guarantee of inclusion in AI answers.\n`;
for (const [file, data] of [["sitemap.xml", sitemap], ["robots.txt", robots], ["llms.txt", llms]]) { await writeFile(new URL(file, pub), data); await writeFile(new URL(file, dist), data); }
// Generic application fallback stays noindex before JavaScript executes.
await writeFile(new URL("index.html", dist), template.replace("</head>", "<title>RSHQ</title>" + tag("robots", "noindex, follow") + "</head>"));
const notFound = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>404 · RSHQ</title><meta name="robots" content="noindex, follow">${styles}</head><body><main><h1>404</h1><p lang="ar">الصفحة غير موجودة</p><p lang="fr" dir="ltr">Page introuvable</p><p lang="en" dir="ltr">Page not found</p>${seoLanguages.map(l => `<p><a href="${href("services", l)}" lang="${l}">${escapeHtml(pages.services[l].title)}</a></p>`).join("")}</main></body></html>`;
await writeFile(new URL("404.html", dist), notFound);
console.log(`SEO: ${urls.length} localized HTML pages, sitemap, robots, llms, branding assets; indexing ${enabled ? "enabled" : "disabled"}.`);
