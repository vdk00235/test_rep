import assert from "node:assert/strict";
import { chromium } from "playwright";
import { pages, origin } from "../src/seo/model.ts";
const base = process.env.SEO_TEST_ORIGIN || "http://localhost:5180";
const browser = await chromium.launch({ channel: "chrome" });
try {
 const context = await browser.newContext();
 await context.route("**/api/v1/**", r => r.fulfill({ status: r.request().url().endsWith("/auth/me") ? 401 : 200, json: { items: [], platforms: [] } }));
 const page = await context.newPage();
 const errors = [];
 page.on("pageerror", e => errors.push(e.message));
 for (const key of ["login", "signup"]) for (const l of ["ar", "fr", "en"]) {
  await page.goto(`${base}/${l}/${key}`, { waitUntil: "domcontentloaded" });
  await page.locator(".seo-content").first().waitFor();
  assert.equal(await page.title(), pages[key][l].title);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), `${origin}/${l}/${key}`);
  assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /^index/);
  assert.equal(await page.locator('input[name="email"]').count(), 1);
  for (const query of ["next=%2Forders", "token=private-test-token"]) {
   const response = await page.goto(`${base}/${l}/${key}?${query}`, { waitUntil: "domcontentloaded" });
   assert.match(response.headers()["x-robots-tag"], /noindex/);
   await page.waitForFunction(() => document.querySelector('meta[name="robots"]')?.content.includes("noindex"));
   assert.equal(await page.locator('link[rel="canonical"]').count(), 0);
  }
 }
 assert.deepEqual(errors, []);
 console.log("PASS: six localized auth pages, forms, metadata and 12 sensitive query variants; no runtime errors.");
} finally { await browser.close(); }

