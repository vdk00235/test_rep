// API stubs exercise the existing UI contracts; no requests reach a live API.
import assert from "node:assert/strict";
import { chromium } from "playwright";
const base = process.env.SEO_TEST_ORIGIN || "http://localhost:5178";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  const errors = [], writes = [];
  page.on("pageerror", e => errors.push(e.message));
  const service = { id: "qa-service", name: "QA contract service", description: "Only used by intercepted browser tests", currency: "USD", customer_rate: "1.000000", rate_basis: 1000, min_quantity: 10, max_quantity: 10000 };
  const order = { id: "qa-order", service_name: service.name, quantity: 100, currency: "USD", customer_charge: "0.100000", status: "completed", created_at: "2026-12-19T00:00:00Z", input_data: { link: "https://example.com/test" } };
  await page.route("**/api/v1/**", async r => {
    const req = r.request(), url = new URL(req.url()), path = url.pathname.slice(7), send = json => r.fulfill({ json });
    if (req.method() !== "GET") {
      writes.push({ path, headers: req.headers(), body: req.postData() });
      if (path === "/quotes") return send({ ...req.postDataJSON(), binding: true, quote_token: "qa-bound-quote", expires_at: new Date(Date.now() + 60000).toISOString(), customer_charge: "0.100000" });
      assert.equal(req.headers()["x-csrf-token"], "qa-csrf");
      if (path === "/orders") return send(order);
      if (path === "/deposit-requests") return send({ id: "qa-deposit", status: "pending" });
      return r.abort();
    }
    if (path === "/auth/me") return send({ id: "qa-user", username: "qa-customer" });
    if (path === "/auth/csrf") return send({ csrf_token: "qa-csrf" });
    if (path === "/wallets") return send({ wallets: [{ currency: "USD", available_balance: "10.000000", reserved_balance: "0.000000" }] });
    if (path === "/private-services") return send({ items: [] });
    if (path === "/services/qa-service") return send(service);
    if (path === "/services/qa-service/input-fields") return send({ fields: [{ name: "link", type: "string", required: true }] });
    if (path === "/orders/qa-order") return send(order);
    if (path === "/orders") return send({ items: [order], total: 1 });
    if (path === "/orders/summary") return send({ total: 1 });
    if (path === "/deposit-wallet-catalog") return send({ categories: [{ id: "qa-category", name: "QA method", wallets: [{ id: "qa-wallet", name: "QA wallet", receiver_number: "test-only", description: "Test only" }] }] });
    if (path === "/wallets/USD/transactions") return send({ transactions: [{ transaction_type: "deposit", status: "completed", created_at: order.created_at, currency: "USD", entries: [{ bucket: "available", amount: "10.000000" }] }], has_more: false });
    return send({ items: [], total: 0, unread_count: 0 });
  });
  await page.goto(base + "/en/services/qa-service");
  await page.locator('input[name="quantity"]').fill("100");
  await page.locator('input[name="link"]').fill("https://example.com/test");
  await page.getByRole("button", { name: "Review order and price" }).click();
  await page.getByRole("button", { name: /Confirm order/ }).click();
  const details = page.locator('main a[href="/orders/qa-order"]');
  await details.waitFor(); await details.click();
  await page.waitForURL("**/orders/qa-order");
  await page.locator("main").getByText(service.name).waitFor();
  assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
  const placed = writes.find(x => x.path === "/orders");
  const payload = JSON.parse(placed.body);
  assert.equal(payload.quote_token, "qa-bound-quote"); assert.equal(payload.quantity, 100); assert.equal(payload.service_id, service.id); assert.equal(payload.input_data.link, "https://example.com/test");
  assert.ok(placed.headers["idempotency-key"]);
  await page.goto(base + "/en/addfunds");
  await page.locator('input[name="sender_number"]').fill("qa-sender");
  await page.locator('input[name="amount"]').fill("2");
  await page.locator('input[name="currency"]').fill("USD");
  await page.locator('input[name="proof"]').setInputFiles({ name: "proof.txt", mimeType: "text/plain", buffer: Buffer.from("QA transfer proof, not a payment") });
  await page.getByRole("button", { name: "Submit deposit" }).click();
  await page.waitForFunction(() => document.querySelector('input[name="sender_number"]')?.value === "");
  const deposit = writes.find(x => x.path === "/deposit-requests");
  assert.match(deposit.headers["content-type"], /multipart\/form-data/); assert.ok(deposit.headers["idempotency-key"]); assert.match(deposit.body, /qa-wallet/);
  await page.goto(base + "/en/transactions");
  await page.locator("main").getByText("available · 10.00 USD").waitFor();
  assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
  assert.equal(await page.locator('link[rel="canonical"]').count(), 0);
  assert.deepEqual(errors, []);
  console.log("PASS: bound quote, CSRF/idempotency order submission, order receipt/detail navigation, account balance, multipart deposit submission and transaction history. All API calls intercepted; no real order or payment.");
} finally { await browser.close(); }
