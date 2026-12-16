import { chromium } from "playwright";
import fs from "node:fs";
const browser = await chromium.launch({ channel: "chrome" });
const p = await browser.newPage({ viewport: { width: 1366, height: 900 } });
const responses = {},
  errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("response", (r) => {
  if (r.url().includes("/api/v1/"))
    responses[r.url().split("/api/v1/")[1]] = r.status();
});
await p.route("**/*", (r) =>
  r.request().method() === "GET" &&
  r.request().url().startsWith("http://127.0.0.1:5178/")
    ? r.continue()
    : r.abort(),
);
try {
  await p.goto("http://127.0.0.1:5178/services");
  const a = p.locator('a[href^="/services/"]').first();
  await a.waitFor({ timeout: 80000 });
  await a.click();
  await p.locator(".spec").first().waitFor({ timeout: 70000 });
  await p.waitForLoadState("networkidle", { timeout: 65000 });
  await p.screenshot({ path: "qa/detail.png" });
  console.log(p.url(), responses, errors);
} finally {
  fs.writeFileSync(
    "qa/detail.json",
    JSON.stringify({ responses, errors }, null, 2),
  );
  await browser.close();
}
