# RSHQ SEO validation — 19 December 2026

Tested locally on Windows with Node 26.13.1 and Playwright/installed Chrome. Customer application built from `frontend/customer app`; deployment rules served by `scripts/serve-built.mjs` on port 5178. No live user order, payment, login or account mutation was performed.

| Check | Actual outcome |
|---|---|
| Customer `npm run build` | PASS: TypeScript, Vite and static generation; 33 public localized HTML pages plus sitemap/robots/llms, branding and 404. Nonfatal dependency `use client` bundler warnings remain. |
| Admin `npm run build` | PASS: translation coverage check (803/803 strings), TypeScript and Vite. Admin initial HTML has noindex/nofollow. |
| `npm test` | PASS: 13 existing tests, including exact money handling, quantity forwarding, quote binding/expiration checks and editorial path/content checks. |
| `node tests/auth.mjs` | PASS: session guard, login, verification, signup and password reset with intercepted API responses. |
| `npm run test:seo` | PASS: all 33 public pages return readable initial HTML and render in browser with matching titles/descriptions/canonical/hreflang/lang/dir; graph parsing, FAQ content/schema consistency, language switching, 28 route categories of noindex checks, 308 normalization and actual 404 status. Also checks legacy public paths across locales, sitemap URL resolution, robots, llms, manifest, PNG dimensions, icon fetching, no-JS FAQ, mobile overflow and no unexpected JavaScript/console errors. |
| `node tests/seo-transactions.mjs` | PASS: existing quote → order confirmation → receipt → order detail workflow; exact order body fields, bound quote token, CSRF and idempotency headers; account balance; multipart deposit submission; transaction history and noindex. All API calls intercepted; zero real order/payment operations. |
| `node tests/seo-build-config.mjs` | PASS: staging noindex and empty sitemap; optional Google/Bing verification values safely escaped; production regenerated without test tokens or staging flags. |
| `node tests/customer-navigation.mjs` | FAIL in an existing review-image assertion: waits for obsolete `.portrait`, while current source uses `.archive-review-avatar`. This file was not altered. Its later assertions did not run. New transaction tests independently cover financial and order navigation. |
| Build output assets | PASS: 16/32 favicon PNGs, multi-frame ICO, SVG, 180 touch icon, 192/512 Android icons and three 1200×630 language-specific PNG social images fetched successfully. |
| Visual inspection | Mobile services and Arabic About captured; mobile related-link wrapping corrected with scoped SEO styles. Social image inspected against actual orange R mark. Native FAQ opens without JavaScript. |
| Backend diff | No backend files changed. Existing client API implementation, checkout/order functions, auth functions and financial functions were not modified. New API docs change adds French text only. |

The local server applies the checked-in Vercel rules, including status/header behavior; it is not evidence that those rules have been deployed on Vercel. Live host/CDN behavior, Search Console/Bing ownership, sitemap submission, rich-result validation services and social cache previews still need post-deployment verification.

No field Core Web Vitals result, Lighthouse score, search ranking, competitor traffic or AI answer inclusion is claimed. Initial JS gzip decreased from about 144.7 kB to about 138.8 kB through route splitting; CSS decreased from 12.78 kB to about 11.83 kB. Real LCP/INP/CLS require production measurement.

Unreviewed legal/archive translations remain intentionally outside the indexable inventory. No verified search-volume dataset was available; the keyword map records assumptions and a small public competitor-content sample, not quantitative demand estimates.

Generated review images: `frontend/customer app/qa/seo-services-mobile.png`, `frontend/customer app/qa/seo-about-ar.png`. They use intercepted empty catalog data, not a real catalog availability audit.

## Vercel Chrome dependency fix

The original asset-generation step required system Chrome during deployment and failed on Vercel without it. It has been moved to the optional local `npm run generate:branding` command. Production now copies versioned public images and generates HTML/XML/manifest using Node only. `npm run test:build` passes the complete TypeScript/Vite/SEO pipeline with Playwright imports actively blocked; all 33 pages and byte-identical public branding assets are verified. Staging and verification-token tests also pass after the change. This is local build evidence; no Vercel redeployment is claimed.
