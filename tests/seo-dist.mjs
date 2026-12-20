import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { load } from "cheerio";
import { pages, origin, seoLanguages, href } from "../src/seo/model.ts";

const titles = new Set(), descriptions = new Set();
let count = 0, resources = 0, links = 0;
for (const [key, translations] of Object.entries(pages)) for (const l of seoLanguages) {
  const path = href(key, l), canonical = origin + path;
  const $ = load(await readFile(`dist${path}/index.html`, "utf8"));
  assert.equal($("title").text(), translations[l].title);
  assert.ok(!titles.has($("title").text()), `duplicate title ${path}`);
  titles.add($("title").text());
  const description = $('meta[name="description"]').attr("content");
  assert.ok(description && !descriptions.has(description), `duplicate description ${path}`);
  descriptions.add(description);
  assert.equal($('link[rel="canonical"]').attr("href"), canonical);
  assert.equal($('meta[name="robots"]').length, 1);
  assert.equal($("h1").length, 1);
  assert.equal($("html").attr("lang"), l);
  for (const a of [...seoLanguages, "x-default"]) assert.equal($(`link[hreflang="${a}"]`).attr("href"), origin + href(key, a === "x-default" ? "ar" : a));
  const graph = JSON.parse($('script[type="application/ld+json"]').text());
  assert.equal(graph["@graph"][2].url, canonical);
  for (const el of $("a[href]").toArray()) {
    const u = new URL($(el).attr("href"), canonical);
    if (u.origin !== origin) continue;
    assert.ok((await stat(`dist${u.pathname}/index.html`)).isFile(), `broken public link ${u}`);
    links++;
  }
  for (const el of $('img[src],script[src],link[rel="stylesheet"],link[rel="icon"],link[rel="manifest"],link[rel="apple-touch-icon"]').toArray()) {
    const u = new URL($(el).attr("src") || $(el).attr("href"), canonical);
    if (u.origin !== origin) continue;
    assert.ok((await stat(`dist${u.pathname}`)).size > 0, `missing resource ${u}`);
    if (el.tagName === "img") assert.ok($(el).attr("alt"));
    resources++;
  }
  count++;
}
const xml = load(await readFile("dist/sitemap.xml", "utf8"), { xml: true });
assert.equal(xml("url").length, count);
assert.equal(new Set(xml("loc").toArray().map(el => xml(el).text())).size, count);
for (const el of xml("loc").toArray()) {
  const u = new URL(xml(el).text());
  assert.equal(u.origin, origin);
  assert.ok((await stat(`dist${u.pathname}/index.html`)).isFile());
}
assert.match(await readFile("dist/robots.txt", "utf8"), /Sitemap: https:\/\/rshqiq\.com\/sitemap\.xml/);
assert.match(await readFile("dist/404.html", "utf8"), /noindex/);
console.log(`PASS: ${count} dist pages, ${links} internal links, ${resources} resource references, unique metadata, reciprocal alternates and sitemap.`);
