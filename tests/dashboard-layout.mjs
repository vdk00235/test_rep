import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 180));
  });
  let locale,
    stress,
    noWallet = false;
  await page.route("**/api/v1/**", (route) => {
    const url = new URL(route.request().url()),
      path = url.pathname.slice(7);
    const send = (json) => route.fulfill({ json });
    if (path === "/auth/me")
      return send({
        id: "qa",
        username: stress ? "long_username_for_layout_testing" : "mht11",
      });
    if (path === "/wallets")
      return send({
        wallets: noWallet
          ? []
          : [
              {
                currency: "USD",
                available_balance: stress ? "123456.789012" : "2.00",
                reserved_balance: "0.50",
              },
              ...(stress
                ? [
                    {
                      currency: "IQD",
                      available_balance: "12345",
                      reserved_balance: "5",
                    },
                  ]
                : []),
            ],
      });
    if (path === "/public/metrics") errors.push(path);
    if (path === "/me/account-level")
      return send({
        program_enabled: true,
        current_level: {
          name: { ar: "الماسي", en: "Diamond" },
          color: "#39bada",
          icon: "gem",
        },
        base_currency: "USD",
        metrics: { completed_order_spend: "30" },
        amount_remaining: "20",
        progress_percent: 60,
        next_level: { name: { ar: "النخبة", en: "Elite" } },
      });
    if (["/categories", "/services"].includes(path)) {
      if (url.searchParams.get("locale") !== locale) errors.push(url.search);
      return send({
        total: 2,
        items: [
          {
            id: "1",
            name:
              locale === "ar"
                ? "متابعون تيك توك | الهند - بدون نقص - ضمان 365 يومًا - 2000 يوميًا"
                : "TikTok Followers | India - No Drop - 365 Days Refill - 2K/Day",
            customer_rate: "0.9746",
            currency: "USD",
            rate_basis: 1000,
            min_quantity: 500,
            max_quantity: 100000,
          },
          {
            id: "2",
            name: "TikTok Views",
            customer_rate: "1",
            currency: "USD",
            rate_basis: 1000,
            min_quantity: 10,
            max_quantity: 10000,
          },
        ],
      });
    }
    if (path.endsWith("/input-fields"))
      return send({
        fields: [
          {
            name: "link",
            type: "url",
            placeholder: "https://…",
            required: true,
          },
        ],
      });
    if (path === "/platforms/supported")
      return send({ items: [{ name: "TikTok", id: "tt", code: "tiktok" }] });
    return send({ items: [] });
  });
  for (const [width, lang] of [
    [390, "ar"],
    [320, "fr"],
    [768, "ku"],
    [1366, "ar"],
    [1024, "en"],
  ]) {
    stress = width === 320 || width === 1024;
    locale = ["ku", "en"].includes(lang) ? lang : "ar";
    await page.setViewportSize({ width, height: 980 });
    await page.goto(
      (process.env.QA_URL || "http://127.0.0.1:5193") +
        "/" +
        lang +
        "/dashboard",
    );
    await page
      .locator(".balance-card b")
      .getByText(stress ? "123,456.789012 USD" : "2.00 USD")
      .waitFor();
    await page
      .locator(".dashboard-tier .tier-spend")
      .getByText("30.00 USD")
      .waitFor();
    await page.locator(".service-picker:enabled").waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (stress)
      await page.evaluate(
        () => (document.documentElement.dataset.theme = "dark"),
      );
    assert.equal(
      await page.locator(".greeting small").isVisible(),
      width > 720,
    );
    assert.equal(
      await page.locator(".balance-owner").isVisible(),
      width <= 720,
    );
    if (width <= 720) {
      const title = await page.locator(".greeting h1").boundingBox();
      const balance = await page.locator(".balance-card").boundingBox();
      assert(title.y + title.height <= balance.y);
    }
    if (width > 720) {
      const icon = await page.locator(".balance-main .tile").boundingBox();
      const amount = await page.locator(".balance-main b").boundingBox();
      assert(icon.y + icon.height <= amount.y);
    }
    await page.screenshot({
      path: "qa/balance-" + width + ".png",
      animations: "disabled",
    });
    const picker = page.locator(".service-picker");
    await picker.click();
    await picker.locator('option[value="2"]').click();
    assert.equal(await picker.inputValue(), "2");
    await page.locator("#quantity-range").getByText("10000").waitFor();
    assert.equal(
      await page.locator("input[name=quantity]").getAttribute("placeholder"),
      null,
    );
    assert.equal(
      await page.locator("input[name=link]").getAttribute("placeholder"),
      null,
    );
    if (width === 390) {
      await page.locator("#quantity-range").evaluate(el => el.scrollIntoView({block:"center", behavior:"instant"}));
      await page
        .locator("fieldset")
        .screenshot({ path: "qa/quantity-mobile.png", animations:"disabled" });
    }
    await page.evaluate(
      (theme) => (document.documentElement.dataset.theme = theme),
      stress ? "light" : "dark",
    );
    if (width <= 960) {
      await page.locator(".dock a[href='#menu']").click();
      await page.locator("dialog .menu-level .lucide-gem").waitFor();
      assert.equal(
        await page.locator("dialog progress").getAttribute("value"),
        "60",
      );
      assert(
        await page
          .locator("dialog")
          .evaluate((e) => e.scrollWidth <= e.clientWidth),
      );
      await page.screenshot({
        path: "qa/level-" + width + ".png",
        animations: "disabled",
      });
      await page.keyboard.press("Escape");
    }
    await page.locator(".balance-card").click();
    await page.locator(".funds-actions b").getByText("0.50 USD").waitFor();
    await page.evaluate(async (dark) => {
      document.documentElement.dataset.theme = dark ? "dark" : "light";
      await document.fonts.ready;
    }, stress);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.locator(".funds-summary").screenshot({
      path: "qa/funds-" + width + ".png",
      animations: "disabled",
    });
    if (stress) {
      await page.locator(".funds-summary button").getByText("IQD").click();
      assert.equal(
        await page.locator(".funds-value").innerText(),
        "12,345.00 IQD",
      );
      await page.locator(".funds-summary button").getByText("USD").click();
    }
    await page.locator(".funds-actions a").click();
    await page.locator('.funds-actions a[href="/addfunds"]').waitFor();
    console.log(width, lang, "passed");
  }
  noWallet = true;
  await page.locator(".funds-actions a").click();
  await page.locator(".funds-value").getByText("Unavailable").waitFor();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
