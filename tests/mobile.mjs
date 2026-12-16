import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 320, height: 850 } });
  await p.goto("http://127.0.0.1:5178/services");
  await p.locator('a[href^="/services/"]').first().waitFor({ timeout: 55000 });
  await p.evaluate(() => document.fonts.ready);
  console.log(
    await p.evaluate(() => [
      document.documentElement.scrollWidth,
      document.querySelector(".promo").getBoundingClientRect().top,
      document
        .querySelector(".side a[href^='/services/']")
        .getBoundingClientRect().top,
    ]),
  );
  await p.screenshot({ path: "qa/mobile-catalog.png", animations: "disabled" });
} finally {
  await b.close();
}
