import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 780 } });
  p.setDefaultTimeout(8000);
  const errors = [];
  let resume;
  const held = new Promise((resolve) => (resume = resolve));
  p.on("pageerror", (e) => errors.push(e.message));
  await p.route("**/api/v1/**", async (r) => {
    const req = r.request(),
      url = new URL(req.url()),
      path = url.pathname.slice(7);
    if (req.method() !== "GET") return r.abort();
    const send = (json) => r.fulfill({ json });
    if (path === "/auth/me") {
      if (p.url().endsWith("/orders")) await held;
      await new Promise((resolve) => setTimeout(resolve, 1200));
      return send({ id: "qa", username: "QA" });
    }
    if (path.startsWith("/orders?"))
      await new Promise((resolve) => setTimeout(resolve, 2500));
    if (path === "/wallets")
      return send({
        wallets: [{ currency: "USD", available_balance: "1.00" }],
      });
    if (path.endsWith("/input-fields"))
      return send({
        fields: [
          { name: "link", type: "string", required: true },
          { name: "quantity", type: "integer", required: true },
        ],
      });
    if (path === "/platforms/supported")
      return send({
        items: ["instagram", "tiktok", "facebook", "telegram", "x-twitter"].map(
          (code) => ({ id: code, code, name: code }),
        ),
      });
    if (path === "/categories")
      return send({
        total: 201,
        items: [
          {
            id: url.searchParams.get("page"),
            name: "category " + url.searchParams.get("page"),
          },
        ],
      });
    if (path === "/services") return r.fulfill({ status: 503, json: {} });
    if (path === "/services/recent")
      return send({ items: [{ id: "offer", name: "Twitter Views" }] });
    if (
      path === "/services/recent-item" ||
      path === "/services/recent-detail" ||
      path === "/services/offer"
    )
      return send({
        id: "offer",
        name: "Twitter Views",
        min_quantity: 104,
        max_quantity: 10000000,
        currency: "USD",
        customer_rate: "0.048400",
        rate_basis: 1000,
      });
    return send({ items: [] });
  });
  for (const route of ["orders", "client-reviews", "dashboard"]) {
    await p.goto("http://127.0.0.1:5178/" + route, {
      waitUntil: "domcontentloaded",
    });
    if (route === "orders") {
      await p.locator(".pending-content").waitFor();
      assert.equal(await p.locator(".inside").count(), 0);
      await p.screenshot({ path: "qa/customer-loading.png" });
      resume();
    }
    await p.locator(".inside").waitFor();
    assert.equal(await p.locator(".outside,.session-gate").count(), 0);
    if (route === "orders") await p.locator("[aria-label=Theme]").click();
    if (route === "client-reviews") {
      await p.locator(".portrait").first().waitFor();
      await p.waitForFunction(
        () =>
          Array.from(document.querySelectorAll(".portrait img")).every(
            (x) => x.complete && x.naturalWidth > 0,
          ),
        null,
        { timeout: 20000 },
      );
      console.log(
        "images",
        await p
          .locator(".portrait img")
          .evaluateAll((es) => es.map((e) => e.naturalWidth)),
      );
      await p.screenshot({ path: "qa/customer-reviews.png" });
      await p.setViewportSize({ width: 360, height: 780 });
      console.log(
        "mobile overflow",
        await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      );
      await p.setViewportSize({ width: 1366, height: 780 });
    }
    if (route === "dashboard") {
      await p.locator("input[name=link]").fill("https://example.com/");
      const qty = p.locator("input[name=quantity]");
      await qty.fill("1000");
      assert.match(await p.locator(".quote-box").innerText(), /0.9516/);
      await qty.fill("100000");
      await p.locator('.quote-box a[href="/addfunds"]').waitFor();
      assert.equal(
        await p.locator(".form>label select").first().locator("option").count(),
        4,
      );
      await p.setViewportSize({ width: 1366, height: 1600 });
      await p.evaluate(() => window.scrollTo(0, 0));
      await p
        .locator("section.form")
        .screenshot({ path: "qa/customer-form.png" });
      await p.setViewportSize({ width: 360, height: 780 });
      assert.equal(
        await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        0,
      );
      console.log("dashboard OK", errors);
    }
  }
  assert.equal(errors.length, 0);
} finally {
  await b.close();
}
