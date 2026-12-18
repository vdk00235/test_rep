import { chromium } from "playwright";
import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
const icons = JSON.parse(
  gunzipSync(readFileSync("../../backend/app/services/support_icons.json.gz")),
);
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  page.on("dialog", (d) => d.accept());
  const user = process.env.QA_URL || "http://127.0.0.1:5193";
  const admin = process.env.ADMIN_URL || "http://127.0.0.1:5194";
  let channels = [];
  await page.addInitScript(() =>
    localStorage.setItem("rshq-admin-locale", "ar"),
  );
  await page.route("**/api/v1/**", (route) => {
    const req = route.request(),
      url = new URL(req.url()),
      path = url.pathname.slice(7);
    const send = (json) => route.fulfill({ json });
    if (path === "/admin/session")
      return send({
        id: "a",
        email: "staff@example.com",
        roles: ["support"],
        permissions: ["admin.support.manage", "admin.support.read"],
      });
    if (path === "/auth/csrf") return send({ csrf_token: "test" });
    if (path === "/auth/me") return send({ id: "a", username: "hussein" });
    if (path === "/admin/support/channels/icons")
      return send(
        icons
          .filter((i) => i.slug.includes(url.searchParams.get("search")))
          .slice(0, 24),
      );
    if (path.includes("support/channels")) {
      if (req.method() === "DELETE") return send(channels.pop());
      if (req.method() === "GET") return send(channels);
      const data = req.postDataJSON();
      channels = [
        {
          id: "one",
          url: data.url,
          icon: icons.find((i) => i.slug === data.icon),
        },
      ];
      return send(channels[0]);
    }
    if (path === "/orders/summary")
      return send({ total: 2, statuses: { processing: 1, completed: 1 } });
    if (path === "/orders")
      return send({
        total: 2,
        items: ["completed", "processing"].map((status, i) => ({
          status,
          id: "11ac3616-2187-4aa8-8a26-cfa91556218" + i,
          service_name: i
            ? "مشاهدات فيديو تيك توك"
            : "متابعون إنستغرام • ضمان ٣٠ يومًا",
          quantity: 1500,
          customer_charge: "0.05126",
          currency: "USD",
          created_at: "2026-12-10T16:07:55Z",
        })),
      });
    return send({ items: [] });
  });
  async function shot(name) {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: "qa/" + name + ".png",
      animations: "disabled",
    });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name,
    );
  }
  await page.goto(user + "/ar/orders");
  await page.locator(".order-seal").waitFor();
  assert.equal(await page.locator(".order-seal").count(), 1);
  await shot("orders-mobile");
  await page.setViewportSize({ width: 1150, height: 800 });
  await page.goto(admin + "/support-channels");
  const panel = page.locator(".channels");
  await panel.locator(".channel-heading button:enabled").click();
  async function save(search, brand, url) {
    await panel.locator("input[type=search]").fill(search);
    await panel.getByRole("button", { name: brand, exact: true }).click();
    await panel.locator("input[type=url]").fill(url);
    await shot("picker-" + search);
    await panel.locator("button[type=submit]").click();
    await panel.locator("form").waitFor({ state: "detached" });
  }
  await save("واتساب", "WhatsApp", "https://wa.me/123");
  await panel.locator("article button").first().click();
  await save("tiktok", "TikTok", "https://www.tiktok.com/@test");
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(user + "/ar/support");
  await page.locator(".help-links a").waitFor();
  assert.equal(
    await page.locator(".help-links a").getAttribute("href"),
    "https://www.tiktok.com/@test",
  );
  await page.evaluate(() => (document.documentElement.dataset.theme = "dark"));
  await shot("help-mobile");
  await page.goto(admin + "/support-channels");
  await panel.locator(".remove-channel").waitFor();
  await shot("admin-mobile");
  await panel.locator(".remove-channel").click();
  await panel.locator("article").waitFor({ state: "detached" });
  assert.equal(channels.length, 0);
  assert.deepEqual(errors, []);
  console.log("Orders and support passed");
} finally {
  await browser.close();
}
