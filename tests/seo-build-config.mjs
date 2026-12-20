import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { load } from "cheerio";
const build = env => execFileSync(process.execPath, ["scripts/build-seo.mjs"], { env: { ...process.env, ...env }, stdio: "pipe" });
try {
  build({ SEO_INDEXABLE: "false", SEO_GOOGLE_VERIFICATION: 'test-only-<>&"', SEO_BING_VERIFICATION: "test-only-bing" });
  const $ = load(await readFile("dist/fr/faq/index.html", "utf8"));
  assert.equal($('meta[name="rshq-indexing"]').attr("content"), "disabled");
  assert.match($('meta[name="robots"]').attr("content"), /noindex/);
  assert.equal($('meta[name="google-site-verification"]').attr("content"), 'test-only-<>&"');
  assert.equal($('meta[name="msvalidate.01"]').attr("content"), "test-only-bing");
  // Runtime head cleanup must preserve ownership verification.
  $('[data-seo]').remove();
  assert.equal($('meta[name="google-site-verification"]').length, 1);
  assert.equal($('meta[name="msvalidate.01"]').length, 1);
  assert.equal(load(await readFile("dist/sitemap.xml", "utf8"), { xml: true })("url").length, 0);
} finally {
  build({ SEO_INDEXABLE: "true", SEO_GOOGLE_VERIFICATION: "", SEO_BING_VERIFICATION: "" });
}
const $ = load(await readFile("dist/fr/faq/index.html", "utf8"));
assert.equal($('meta[name="rshq-indexing"], meta[name="google-site-verification"], meta[name="msvalidate.01"]').length, 0);
assert.match($('meta[name="robots"]').attr("content"), /^index/);
console.log("PASS: staging noindex/empty sitemap, escaped optional verification tokens, and clean production output restored without test tokens.");
