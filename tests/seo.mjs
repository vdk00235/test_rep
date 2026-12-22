import assert from "node:assert/strict";
import { get } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { chromium } from "playwright";
import { load } from "cheerio";
import { pages, origin, seoLanguages, href } from "../src/seo/model.ts";
const local = process.env.SEO_TEST_ORIGIN || "http://localhost:5178";
const browser = await chromium.launch({ channel: "chrome" });
const failures = [], errors = [];
let count = 0;
try {
  const www = await new Promise((resolve, reject) => {
    get(local + "/fr/faq?source=check", { headers: { Host: "www.rshqiq.com" } }, response => {
      response.resume(); resolve(response);
    }).on("error", reject);
  });
  assert.equal(www.statusCode, 308);
  assert.equal(www.headers.location, origin + "/fr/faq?source=check");
  const context = await browser.newContext();
  await context.route("**/api/v1/**", async r => {
    const p = new URL(r.request().url()).pathname.slice(7);
    if (p === "/auth/me") return r.fulfill({ status: 401, json: {} });
    if (p === "/private-services") return r.fulfill({ json: { items: [] } });
    return r.fulfill({ json: { items: [], platforms: [], total: 0, page: 1, page_size: 25, has_more: false } });
  });
  const page = await context.newPage();
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !m.text().includes("401 (Unauthorized)")) errors.push(m.text()); });
  for (const [key, translations] of Object.entries(pages)) for (const l of seoLanguages) {
    const url = href(key, l), expected = origin + url;
    const response = await fetch(local + url); assert.equal(response.status, 200, url);
    const $ = load(await response.text());
    assert.equal($("title").text(), translations[l].title);
    assert.equal($("h1").length, 1); assert.equal($("html").attr("lang"), l); assert.equal($("html").attr("dir"), l === "ar" ? "rtl" : "ltr");
    assert.equal($('meta[name="description"]').attr("content"), translations[l].description);
    assert.equal($('link[rel="canonical"]').attr("href"), expected);
    assert.equal($('link[rel="alternate"]').length, 4);
    assert.match($('meta[name="robots"]').attr("content"), /^index/);
    const schema = JSON.parse($('script[type="application/ld+json"]').text());
    assert.equal(schema["@graph"][2].url, expected);
    for (const node of schema["@graph"]) assert.ok(!("aggregateRating" in node));
    if (key === "faq") assert.equal(schema["@graph"][2].mainEntity.length, $("details").length);
    // Stored language must not override language-specific URLs.
    await page.addInitScript(() => localStorage.setItem("language", "ku"));
    await page.goto(local + url);
    const authForm = ["login", "signup"].includes(key);
    await page.waitForSelector(authForm ? "form.access" : key === "blog" ? ".journal-entry" : ".seo-content");
    await page.waitForFunction(() => document.querySelectorAll('meta[name="robots"]').length === 1);
    assert.equal(await page.title(), translations[l].title);
    assert.equal(await page.locator("h1").count(), 1);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), expected);
    assert.equal(await page.locator("html").getAttribute("lang"), l);
    assert.equal(await page.locator("html").getAttribute("dir"), l === "ar" ? "rtl" : "ltr");
    assert.equal(await page.locator('link[rel="alternate"]').count(), 4);
    if (authForm) assert.equal(await page.locator(".seo-content nav").count(), 0);
    else if (key === "blog") assert.equal(await page.locator(".journal-entry").count(), l === "ar" ? 22 : 6);
    else assert.ok((await page.locator("main").textContent()).includes(translations[l].sections[0][1]), url);
    if (key === "api" && l === "fr") assert.ok(!(await page.locator("main").textContent()).includes("A server-to-server"));
    count++;
  }
  await page.goto(local + "/ar/aboutus");
  await page.locator('select[aria-label="Language"]').selectOption("fr");
  await page.waitForURL("**/fr/aboutus");
  assert.equal(await page.locator("html").getAttribute("dir"), "ltr");
  await page.goto(local + "/ku/aboutus");
  await page.locator(".seo-content").waitFor();
  assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
  assert.equal(await page.locator('link[rel="alternate"]').count(), 0);
  await page.setViewportSize({ width: 360, height: 800 });
  await mkdir("qa", { recursive: true });
  for (const l of seoLanguages) {
    await page.goto(local + `/${l}/services`);
    await page.locator(".seo-content").waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `mobile ${l}`);
  }
  await page.locator("main").evaluate(async el => { await Promise.all(el.getAnimations().map(a => a.finished)); });
  await page.screenshot({ path: "qa/seo-services-mobile.png", fullPage: true });
  await page.goto(local + "/ar/aboutus");
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.locator("main").evaluate(async el => { await Promise.all(el.getAnimations().map(a => a.finished)); });
  await page.screenshot({ path: "qa/seo-about-ar.png", fullPage: true });
  for (const key of ["login", "signup"]) for (const l of seoLanguages) {
    for (const query of ["next=%2Forders", "token=private-test-token"]) {
      const r = await fetch(local + `/${l}/${key}?${query}`);
      assert.match(r.headers.get("x-robots-tag"), /noindex/);
      await page.goto(local + `/${l}/${key}?${query}`);
      await page.waitForFunction(() => document.querySelector('meta[name="robots"]')?.content.includes("noindex"));
      assert.equal(await page.locator('link[rel="canonical"]').count(), 0);
    }
  }
  const filtered = await fetch(local + "/ar/services?service=qa-private");
  assert.match(filtered.headers.get("x-robots-tag"), /noindex/);
  await page.goto(local + "/ar/services?service=qa-private");
  await page.waitForFunction(() => document.querySelector('meta[name="robots"]')?.content.includes("noindex"));
  assert.equal(await page.locator('link[rel="canonical"]').count(), 0);
  for (const key of ["verify-email", "resetpassword", "dashboard", "account", "account-level", "orders", "massorder", "addfunds", "transactions", "notifications", "support", "assistant", "affiliates", "withdraw", "logout", "services/private-id", "gift", "cards", "ios", "profit", "child-panel", "client-reviews", "termsofuse", "example", "updates", "blog/yalla-ludo-recharge-site"]) {
    const response = await fetch(local + "/" + key);
    assert.equal(response.status, 200, key);
    const $ = load(await response.text()); assert.match($('meta[name="robots"]').attr("content"), /noindex/);
    assert.match(response.headers.get("x-robots-tag"), /noindex/);
    assert.equal($('link[rel="canonical"]').length, 0);
    await page.goto(local + "/" + key);
    if (["dashboard", "account", "account-level", "orders", "massorder", "addfunds", "transactions", "notifications", "support", "assistant", "affiliates", "withdraw", "logout"].includes(key)) await page.waitForURL("**/login?next=**");
    await page.waitForFunction(() => document.querySelector('meta[name="robots"]')?.content.includes("noindex"));
    assert.equal(await page.locator('link[rel="canonical"]').count(), 0);
  }
  for (const key of ["not-a-page", "fr/not-a-page", "blog/invalid-slug", "assets/missing.js"]) assert.equal((await fetch(local + "/" + key)).status, 404, key);
  const legacy = JSON.parse(await readFile("public/content.json", "utf8"));
  for (const l of seoLanguages) for (const key of ["termsofuse", "example", "client-reviews", "updates", "child-panel", "gift", "ios", "profit", "cards", ...legacy.blog.filter(p => !pages[`blog/${p.slug}`]).map(p => `blog/${p.slug}`)]) {
    const response = await fetch(local + `/${l}/${key}`);
    assert.equal(response.status, 200, `legacy ${l}/${key}`);
    assert.match(response.headers.get("x-robots-tag"), /noindex/);
    assert.equal(load(await response.text())('link[rel="canonical"]').length, 0);
  }
  for (const key of ["/ar/services.html", "/fr/services/", "/en/faq/index.html"]) assert.equal((await fetch(local + key, { redirect: "manual" })).status, 308, key);
  for (const key of Object.keys(pages)) { const r = await fetch(local + "/" + key, { redirect: "manual" }); assert.equal(r.status, 308); assert.equal(r.headers.get("location"), "/ar/" + key); }
  const sitemap = load(await (await fetch(local + "/sitemap.xml")).text(), { xml: true });
  assert.equal(sitemap("url").length, count);
  for (const loc of sitemap("loc").toArray()) { const u = sitemap(loc).text(); assert.ok(u.startsWith(origin + "/")); assert.equal((await fetch(u.replace(origin, local))).status, 200); }
  assert.equal(sitemap("url").first().find("xhtml\\:link").length, 4);
  const robots = await (await fetch(local + "/robots.txt")).text(); assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`)); assert.ok(!robots.includes("Disallow:"));
  assert.match(await (await fetch(local + "/llms.txt")).text(), /not an indexing protocol/);
  const manifest = await (await fetch(local + "/site.webmanifest")).json(); assert.equal(manifest.icons.length, 2);
  for (const file of ["favicon.ico", "favicon.svg", "favicon-16x16.png", "favicon-32x32.png", "apple-touch-icon.png", "android-chrome-192x192.png", "android-chrome-512x512.png", ...seoLanguages.map(l => `og-${l}.png`)]) {
    const r = await fetch(local + "/" + file); assert.equal(r.status, 200); const data = Buffer.from(await r.arrayBuffer()); assert.ok(data.length > 100);
    if (file.endsWith(".png")) { const size = file.startsWith("og-") ? [1200, 630] : file.startsWith("apple") ? [180, 180] : file.includes("512") ? [512, 512] : file.includes("192") ? [192, 192] : file.includes("32x") ? [32, 32] : [16, 16]; assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], size); }
  }
  // All indexable content is readable without JS, including French/English FAQ.
  const nojs = await browser.newContext({ javaScriptEnabled: false });
  const plain = await nojs.newPage();
  for (const l of seoLanguages) { await plain.goto(local + `/${l}/faq`); assert.equal(await plain.locator("details").count(), 5); await plain.locator("summary").first().click(); assert.ok(await plain.locator("details[open]").count()); }
  assert.deepEqual(errors, []);
  console.log(`PASS: ${count} static + browser pages, 28 noindex routes, 404/308, sitemap/hreflang, JSON-LD, icons/OG, language switching, no-JS FAQ, no unexpected console errors.`);
} catch (e) { failures.push(e); throw e; }
finally { await browser.close(); }
