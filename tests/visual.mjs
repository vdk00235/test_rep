import { chromium } from "playwright";
import fs from "node:fs";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const url = "http://127.0.0.1:5178";
const results = [];
async function shot(
  name,
  path,
  width,
  theme = "light",
  lang = "ar",
  isolated = false,
) {
  const page = await browser.newPage({
    viewport: { width, height: width < 600 ? 820 : 850 },
    colorScheme: theme,
  });
  const errors = [],
    requests = {};
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.url().includes("/api/v1/"))
      requests[r.url().split("/api/v1/")[1]] = r.status();
  });
  await page.addInitScript((l) => localStorage.setItem("language", l), lang);
  await page.route("**/*", (r) => {
    const req = r.request();
    if (req.method() !== "GET" || !req.url().startsWith("http://127.0.0.1:51"))
      return r.abort();
    if (isolated && req.isNavigationRequest())
      return r.fulfill({
        contentType: "text/html",
        body: '<!doctype html><div id="root"></div><script type="module" src="/tests/component.tsx"></script>',
      });
    return r.continue();
  });
  await page.goto(path.startsWith("http") ? path : url + path, {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  });
  if (name === "auth-guard")
    await page.waitForURL("**/login?**", { timeout: 25000 });
  await page
    .waitForLoadState("networkidle", {
      timeout: isolated || name === "services" ? 11000 : 4000,
    })
    .catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  if (name.includes("drawer")) await page.locator(".dock a").first().click();
  await page.waitForTimeout(500);
  const info = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    body: document.body.innerText.trim().slice(0, 65),
    path: location.pathname,
  }));
  results.push({ name, width, ...info, errors, requests });
  console.log(name, info.overflow, info.body.slice(0, 26), errors.slice(0, 1));
  await page.screenshot({
    path: "qa/" + name + ".png",
    animations: "disabled",
  });
  await page.close();
}
try {
  const cases = [
    ["login", "/", 1366],
    ["phone", "/", 360],
    ["tablet", "/signup", 768, "dark", "fr"],
    ["before", "http://127.0.0.1:5180/public-site/foloiq.com/en.html", 1366],
    ["order", "/dashboard", 1366, "light", "ar", true],
    ["order-dark", "/dashboard", 1366, "dark", "ar", true],
    ["order-mobile", "/dashboard", 320, "light", "ar", true],
    ["drawer", "/dashboard", 390, "light", "ar", true],
    ["services", "/services", 768, "light", "en"],
    ["auth-guard", "/orders", 390],
    ["blog", "/blog", 1024],
    ["api", "/api", 390, "dark"],
    ["faq", "/faq", 320],
    ["recover", "/resetpassword", 390, "light", "fr"],
    ["verify", "/verify-email", 360],
    ["article", "/blog/bestwebsitefollowiraq", 390],
    ["terms", "/termsofuse", 768],
    ["mobile-fr", "/dashboard", 390, "dark", "fr", true],
    ["tablet-order", "/dashboard", 768, "light", "ar", true],
  ];
  for (const c of cases)
    if (
      c[0] !== "before" &&
      (!process.argv[2] || new RegExp(process.argv[2]).test(c[0]))
    )
      await shot(...c);
} finally {
  fs.writeFileSync("qa/checks.json", JSON.stringify(results, null, 2));
  await browser.close();
}
