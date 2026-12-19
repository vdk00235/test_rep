import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";

const browser = await chromium.launch({ channel: "chrome" });
const root = process.env.QA_URL || "http://127.0.0.1:5193";
const shots = "../../output/order-progress";
await mkdir(shots, { recursive: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  let remaining = 10, completed = false, offline = false, reads = 0;
  await page.route("**/api/v1/**", route => {
    const path = new URL(route.request().url()).pathname.slice(7);
    const send = json => route.fulfill({ json });
    if (path === "/auth/me") return send({ id: "owner", username: "hussein" });
    if (path === "/wallets") return send({ wallets: [{ currency: "USD", available_balance: "25", reserved_balance: "3" }] });
    if (path === "/notifications/unread-count") return send({ unread_count: 0 });
    if (path === "/orders/summary") return send({ total: 5, statuses: { processing: 2, completed: 1, failed: 1, submission_unknown: 1 } });
    if (path === "/orders") {
      reads++;
      if (offline) return route.fulfill({ status: 503, json: { detail: "Temporarily unavailable" } });
      return send({ total: 5, page: 1, page_size: 25, items: [
        { id: "order-live", status: completed ? "completed" : "processing", quantity: 1000, completed_quantity: 1000 - remaining, remaining_quantity: remaining, progress_percent: (1000 - remaining) / 10, progress_updated_at: new Date().toISOString(), service_name: "مشاهدات فيديو تيك توك" },
        { id: "order-completed", status: "completed", quantity: 1500, completed_quantity: 1500, remaining_quantity: 0, service_name: "متابعون إنستغرام • ضمان ٣٠ يومًا" },
        { id: "order-failed", status: "failed", quantity: 1500, completed_quantity: null, remaining_quantity: null, service_name: "إعجابات إنستغرام" },
        { id: "order-unknown", status: "submission_unknown", quantity: 1500, completed_quantity: null, remaining_quantity: null, service_name: "متابعون تيك توك" },
        { id: "order-waiting", status: "processing", quantity: 1500, completed_quantity: null, remaining_quantity: null, service_name: "مشاهدات يوتيوب" },
      ].map(x => ({ ...x, currency: "USD", customer_charge: "3.00", created_at: "2026-12-19T09:30:00Z" })) });
    }
    return send({});
  });
  await page.goto(root + "/ar/orders");
  await page.locator(".delivery-progress").first().waitFor();
  assert.equal(await page.locator(".delivery-track").count(), 2);
  const first = page.locator(".purchase").first();
  assert.equal(await first.getByRole("progressbar").getAttribute("aria-valuenow"), "99");
  assert.match(await first.locator(".delivery-counts").innerText(), /990/);
  assert.equal(await page.locator(".purchase").last().getByRole("progressbar").getAttribute("aria-valuenow"), null);
  await page.screenshot({ path: shots + "/orders-desktop-ar.png", fullPage: true });
  const detail = first.locator(".purchase-links a").first();
  await detail.focus();
  const before = reads;
  remaining = 1;
  await page.waitForFunction(() => document.querySelector(".purchase [role=progressbar]")?.getAttribute("aria-valuenow") === "99.9");
  assert.ok(reads > before, "Counts refresh without navigation");
  assert.ok(await detail.evaluate(el => el === document.activeElement), "Background updates preserve focus");
  remaining = 0; completed = true;
  await first.locator(".order-seal").waitFor();
  assert.equal(await first.getByRole("progressbar").count(), 0);
  assert.match(await first.locator(".delivery-counts").innerText(), /1,000/);
  offline = true;
  await page.locator(".error[role=alert]").first().waitFor();
  assert.equal(await page.locator(".delivery-freshness").count(), 0);
  assert.equal(await page.locator(".purchase").count(), 5, "Outage preserves previous cards");
  offline = false; completed = false; remaining = 10;
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(root + "/ar/orders");
  await page.locator(".delivery-progress").first().waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.screenshot({ path: shots + "/orders-mobile-ar.png", fullPage: true });
  await first.screenshot({ path: shots + "/orders-card-mobile.png" });
  await page.evaluate(() => document.documentElement.dataset.theme = "dark");
  await page.screenshot({ path: shots + "/orders-mobile-dark.png", fullPage: true });
  await page.goto(root + "/en/orders");
  await page.locator(".delivery-progress").first().waitFor();
  assert.equal(await page.locator("html").getAttribute("dir"), "ltr");
  assert.match(await page.locator(".delivery-counts").first().innerText(), /Requested/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await page.locator(".delivery-track > span").first().evaluate(el => getComputedStyle(el).transitionDuration), "0s");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
  console.log("Passed: live counts, precise percentages, persisted completion UI, hidden states, focus preservation, offline retention, RTL/LTR, mobile overflow, reduced motion.");
} finally {
  await browser.close();
}
