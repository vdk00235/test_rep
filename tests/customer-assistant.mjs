import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  page.on("dialog", (d) => d.accept());
  const user = process.env.QA_URL || "http://127.0.0.1:5193";
  const admin = process.env.ADMIN_URL || "http://127.0.0.1:5194";
  let config = null,
    history = [],
    purchases = 0,
    tickets = 0;
  const offer = {
    id: "service-1",
    name: "مشاهدات تيك توك • سرعة عالية",
    currency: "USD",
    customer_rate: "2.5",
    min_quantity: 10,
    max_quantity: 50000,
    rate_basis: 1000,
  };
  const usage = { input: 4218, output: 1240, requests: 48 };
  await page.addInitScript(() =>
    localStorage.setItem("rshq-admin-locale", "ar"),
  );
  await page.route("**/api/v1/**", async (route) => {
    const req = route.request(),
      url = new URL(req.url()),
      path = url.pathname.slice(7);
    const send = (json) => route.fulfill({ json });
    if (path === "/admin/session")
      return send({
        id: "a",
        email: "staff@example.com",
        roles: ["support"],
        permissions: ["read", "manage", "secrets", "test"].map(
          (k) => "admin.ai_settings." + k,
        ),
      });
    if (path === "/auth/csrf") return send({ csrf_token: "test" });
    if (path === "/auth/me") return send({ id: "a", username: "hussein" });
    if (path === "/wallets")
      return send({
        wallets: [{ currency: "USD", available_balance: "25.50" }],
      });
    if (path === "/admin/customer-assistant") {
      if (req.method() === "PUT") {
        config = req.postDataJSON();
        assert(config.api_key);
        delete config.api_key;
        return send(config);
      }
      return send({
        config,
        today: usage,
        yesterday: usage,
        total: { input: 8436, output: 2480, requests: 96 },
      });
    }
    if (path === "/admin/customer-assistant/test")
      return send({ answer: "مرحبًا بك في رشق!" });
    if (path === "/customer-assistant") {
      if (req.method() === "DELETE") history = [];
      if (req.method() !== "POST")
        return send({ enabled: true, items: history });
      const { message } = req.postDataJSON();
      let card = { action: "chat" },
        answer =
          "أهلًا، وش موضوع المنشور؟ قل لي المنصة والجمهور ونبدأ بفكرة تناسبك.",
        suggestions = ["اكتب لي سكربت قصير", "اقترح عنوانًا"];
      if (message.includes("آخر")) {
        card = {
          action: "order",
          record: {
            status: "processing",
            id: "12345678-abcd",
            date: "2026-12-18T12:00:00Z",
            name: offer.name,
            quantity: 500,
          },
        };
        answer = "لقيت طلبك الأخير، هذه تفاصيله.";
        suggestions = ["أريد الإبلاغ عن مشكلة", "اكتب لي محتوى"];
      }
      if (message === "شراء") {
        card = { action: "services", services: [offer] };
        answer = "هذا الخيار يناسب ميزانيتك.";
        suggestions = ["اطلبه"];
      }
      if (message === "بلاغ") {
        card = {
          action: "ticket",
          subject: "تأخر الطلب",
          body: "أريد متابعة طلبي",
        };
        answer = "راجع تفاصيل البلاغ قبل الإرسال.";
      }
      await new Promise((resolve) => setTimeout(resolve, 550));
      card.turn_id = String(history.length);
      const item = { message, card, answer, suggestions };
      history.push(item);
      return send(item);
    }
    if (path === "/customer-assistant/receipt") {
      const { turn_id, resource_id } = req.postDataJSON();
      const item = history[Number(turn_id)];
      item.card =
        resource_id === "ticket-1"
          ? { action: "ticket", receipt: resource_id }
          : {
              action: "order",
              record: {
                id: resource_id,
                status: "pending",
                quantity: 1000,
                date: new Date().toISOString(),
                name: offer.name,
              },
            };
      item.suggestions = [];
      item.answer = "";
      return send(item.card);
    }
    if (path === "/services/service-1") return send(offer);
    if (path.endsWith("input-fields"))
      return send({ fields: [{ name: "link", type: "url", required: true }] });
    if (path === "/quotes")
      return send({
        ...req.postDataJSON(),
        quote_token: "test",
        binding: true,
        expires_at: new Date(Date.now() + 60000).toISOString(),
        customer_charge: "2.5",
      });
    if (path === "/orders" && req.method() === "POST") {
      purchases++;
      return send({ id: "order-1", status: "pending" });
    }
    if(path==="/support/channels")return send([]);
    if (path === "/support/tickets" && req.method()==="POST") {
      tickets++;
      return send({ id: "ticket-1" });
    }
    return send({ items: [] });
  });
  async function shot(name) {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: "qa/buddy-" + name + ".png",
      animations: "disabled",
    });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name,
    );
  }
  await page.goto(user + "/ar/assistant");
  await page.locator(".buddy-hello").waitFor();
  await shot("welcome");
  await page.evaluate(() => (document.documentElement.dataset.theme = "dark"));
  await page.locator(".buddy-ideas button").first().click();
  await page.locator(".buddy-typing").waitFor();
  await shot("typing");
  await page.locator(".buddy-record").waitFor();
  await page.locator(".buddy-ideas button").last().click();
  await page.locator(".buddy-turn").nth(1).waitFor();
  await shot("chat");
  await page.reload();
  await page.locator(".buddy-turn").nth(1).waitFor();
  async function say(s) {
    await page.locator(".buddy-compose textarea").fill(s);
    await page.locator(".buddy-compose button").click();
  }
  await say("بلاغ");
  await page.locator(".buddy-action button").click();
  await page.getByText(/تم إرسال البلاغ/).waitFor();
  assert.equal(tickets, 1);
  await say("شراء");
  await page.locator(".buddy-offer button").click();
  await page.locator("input[name=quantity]").fill("1000");
  await page.locator("input[name=link]").fill("https://example.org/test");
  await page.locator(".buddy-action form button.primary").click();
  await page.locator(".quote-box button").waitFor();
  assert.equal(purchases, 0);
  await shot("checkout");
  await page.locator(".buddy-action form button.primary").click();
  await page.getByText(/تم تسجيل طلبك/).waitFor();
  assert.equal(purchases, 1);
  await page.reload();
  await page.getByText(/تم إرسال البلاغ/).waitFor();
  await page
    .locator(".buddy-record")
    .last()
    .getByText("قيد الانتظار")
    .waitFor();
  assert.equal(await page.locator(".buddy-action").count(), 0);
  await page.locator(".buddy-top button").click();
  await page.locator(".buddy-hello").waitFor();
  await page.setViewportSize({ width: 1280, height: 900 });
  await shot("desktop");
  await page.locator('aside a[href="/assistant"]').waitFor();
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto(user + "/ar/support");
  await page.locator('.dock a[href="#menu"]').click();
  await page.locator('dialog a[href="/assistant"]').click();
  await page.locator(".buddy-hello").waitFor();
  await page.goto(user+"/ar/support");
  await page.locator('.dock a[href="/assistant"]').click();
  await page.locator(".buddy-hello").waitFor();
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(admin + "/customer-assistant");
  const panel = page.locator(".agent-admin");
  for (const [key, value] of Object.entries({
    provider: "Example",
    model: "test",
    base_url: "https://api.example.com/v1",
    api_key: "fake-key",
  }))
    await panel.locator("input[name=" + key + "]").fill(value);
  await shot("admin-form");
  await panel.locator(".primary-button").click();
  await panel.locator("textarea[name=message]").fill("مرحبا");
  await panel.locator(".primary-button").click();
  await panel.locator("[role=status]").waitFor();
  await shot("admin");
  await page.setViewportSize({ width: 360, height: 800 });
  await shot("admin-mobile");
  assert.deepEqual(errors, []);
  console.log("customer + admin assistant workflows passed");
} finally {
  await browser.close();
}
