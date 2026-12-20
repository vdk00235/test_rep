import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.env.SEO_TEST_ORIGIN || "http://localhost:5178";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(12000);
  const errors = [],
    writes = [],
    privateReads = [];
  let session = "guest",
    login = "verify";
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => localStorage.setItem("customer-layout", "1"));
  await page.route("**/*", async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (url.origin !== origin) return route.abort();
    if (!url.pathname.startsWith("/api/v1/"))
      return req.method() === "GET" ? route.continue() : route.abort();
    const path = url.pathname.slice(7);
    const send = (json, status = 200) => route.fulfill({ json, status });
    if (path === "/auth/me") {
      if (session === "offline") return route.abort();
      if (session === "invalid") return send({});
      if (session === "unavailable") return send({}, 503);
      return session === "active"
        ? send({ id: "qa", username: "QA" })
        : send({}, 401);
    }
    if (path === "/auth/csrf") return send({ csrf_token: "test-csrf" });
    if (path === "/auth/verification/status")
      return send({ attempts_remaining: 3 });
    if (req.method() !== "GET") {
      writes.push(path);
      if (
        path !== "/auth/password/reset-confirm" &&
        req.headers()["x-csrf-token"] !== "test-csrf"
      )
        return send({}, 403);
      if (path === "/auth/login") {
        if (login === "delivery-error")
          return send(
            { error: { code: "EMAIL_UNAVAILABLE", message: "Retry delivery" } },
            503,
          );
        if (login === "verify")
          return send({ requires_verification: true }, 202);
        if (login === "invalid") return send({ authenticated: false });
        session = "active";
        return send({ authenticated: true });
      }
      if (path === "/auth/verification/verify") {
        if (req.postDataJSON().code !== "12345678") return send({}, 422);
        session = "active";
        return send({ verified: true });
      }
      if (path === "/auth/register")
        return send({ verification_required: true }, 201);
      if (path === "/auth/password/reset-request") return send({ sent: true });
      if (path === "/auth/password/reset-confirm") return send({ reset: true });
      return route.abort();
    }
    if (session !== "active" && path !== "/platforms/supported")
      privateReads.push(path);
    return send({ items: [], wallets: [], total: 0 });
  });
  const go = (path) =>
    page.goto(origin + path, { waitUntil: "domcontentloaded" });
  const input = (name) =>
    page.locator('form.access input[name="' + name + '"]');
  const submit = () => page.locator("form.access .primary").click();
  const credentials = async () => {
    await input("email").fill("test@example.com");
    await input("password").fill("local-test-only");
  };
  for (session of ["guest", "offline", "invalid", "unavailable"]) {
    await go("/");
    await input("email").waitFor();
    assert.equal(new URL(page.url()).pathname, "/ar/login");
    assert.equal(await page.locator(".inside").count(), 0);
    if (session !== "guest")
      await page.locator('[role="alert"]').first().waitFor();
  }
  assert.deepEqual(privateReads, []);
  session = "guest";
  await go("/orders?page=2");
  await credentials();
  assert.equal(new URL(page.url()).searchParams.get("next"), "/orders?page=2");
  await submit();
  await input("code").fill("123456");
  assert.equal(await input("code").evaluate((el) => el.checkValidity()), false);
  await input("code").fill("12345678");
  await submit();
  await page.locator(".inside").waitFor();
  assert.equal(page.url(), origin + "/orders?page=2");
  await go("/");
  await page.locator(".inside").waitFor();
  session = "guest";
  await go("/signup");
  await input("username").fill("qa-user");
  await credentials();
  await input("repeat").fill("local-test-only");
  await page.locator("form.access input[type=checkbox]").check();
  await submit();
  await input("code").waitFor();
  await go("/resetpassword");
  await input("email").fill("test@example.com");
  await submit();
  await page.locator("form.access .ok").waitFor();
  await go("/resetpassword?token=" + "t".repeat(43));
  await input("password").fill("local-test-only");
  await input("repeat").fill("local-test-only");
  await submit();
  await input("email").waitFor();
  login = "delivery-error";
  await credentials();
  await submit();
  await page.locator('form.access a[href^="/verify-email"]').waitFor();
  login = "invalid";
  await submit();
  await page
    .locator('form.access a[href^="/verify-email"]')
    .waitFor({ state: "detached" });
  await page.locator("form.access [role=alert]").waitFor();
  login = "success";
  await submit();
  await page.locator(".inside").waitFor();
  assert.equal(page.url(), origin + "/dashboard");
  assert.deepEqual(writes, [
    "/auth/login",
    "/auth/verification/verify",
    "/auth/register",
    "/auth/password/reset-request",
    "/auth/password/reset-confirm",
    "/auth/login",
    "/auth/login",
    "/auth/login",
  ]);
  assert.deepEqual(errors, []);
  console.log(
    "PASS session guard, login, verification, signup and password reset",
  );
} finally {
  await browser.close();
}
