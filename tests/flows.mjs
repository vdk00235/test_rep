import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1366, height: 870 } });
const api = {},
  errors = [];
page.on("pageerror", (x) => errors.push(x.message));
page.on("response", (r) => {
  if (r.url().includes("/api/v1/"))
    api[r.url().split("/api/v1/")[1]] = r.status();
});
await page.route("**/*", (r) =>
  r.request().method() === "GET" &&
  r.request().url().startsWith("http://127.0.0.1:5178/")
    ? r.continue()
    : r.abort(),
);
const go = async (path) => {
  await page.goto("http://127.0.0.1:5178/" + path);
  await page.waitForLoadState("networkidle", { timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
};
try {
  await go("");
  await page.locator('button[aria-label="Theme"]').click();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  await page.locator('button[aria-label="Theme"]').click();
  await page.locator(".pass button").click();
  assert.equal(await page.locator(".pass input").getAttribute("type"), "text");
  await page
    .locator('select[aria-label="Language"]')
    .first()
    .selectOption("fr");
  await page.locator('html[lang="fr"]').waitFor();
  assert.equal(await page.locator("html").getAttribute("dir"), "ltr");
  await page
    .locator('select[aria-label="Language"]')
    .first()
    .selectOption("ar");
  await page.locator('html[dir="rtl"]').waitFor();
  await go("blog");
  assert.equal(await page.locator(".story").count(), 22);
  await page.locator("input[type=search]").fill("سناب");
  assert.ok((await page.locator(".story").count()) < 22);
  await page.locator("input[type=search]").clear();
  await page.screenshot({ path: "qa/blog.png" });
  await go("example");
  assert.ok((await page.locator("pre").count()) >= 3);
  await go("faq");
  await page.locator("summary").first().click();
  assert.equal(await page.locator("details[open]").count(), 1);
  await go("services");
  console.log("catalog", api);
  await page.screenshot({
    path: "qa/live-services.png",
    animations: "disabled",
  });
  assert.ok((await page.locator(".strip .social").count()) > 0);
  await Promise.all([
    page.waitForResponse(
      (r) =>
        r.url().includes("/categories?") && r.url().includes("platform_id="),
      { timeout: 55000 },
    ),
    page.locator(".strip .social").first().click(),
  ]);
  await page.waitForLoadState("networkidle", { timeout: 35000 });
  await page
    .locator(".form select option")
    .nth(1)
    .waitFor({ state: "attached" });
  assert.equal(errors.length, 0);
  console.log("PASS");
} finally {
  fs.writeFileSync("qa/catalog.json", JSON.stringify({ api, errors }, null, 2));
  await browser.close();
}
