# RSHQ SEO implementation

Implemented locally on 19 December 2026. Owner-confirmed public origin: **https://rshqiq.com**. The active customer application is `frontend/customer app`; the separate admin app remains private. Backend, API contracts, authentication, order logic, balances and payment logic were not modified. No deployment or external search-engine verification has been performed.

## Documentation layout

All SEO documentation lives inside the customer application under `docs/seo/`:

- [Implementation and maintenance](SEO_IMPLEMENTATION.md)
- [Initial discovery](SEO_DISCOVERY.md)
- [Multilingual keyword map](SEO_KEYWORD_MAP.md)
- [Recorded validation results](SEO_VALIDATION.md)

Source, script, public asset and test paths below are relative to the customer application root (`frontend/customer app` in the repository). Run npm commands from that application root. Discovery and validation reports record the original implementation checks; moving these documents does not rerun those checks.

## Architecture

`src/seo/model.ts` is the allowlist of reviewed, indexable pages and the shared source of titles, descriptions, multilingual content, canonical URLs, hreflang and JSON-LD. `src/seo/blog.ts` supplies six localized editorial guides based on existing article topics. URLs use `/ar/<route>`, `/fr/<route>`, `/en/<route>`. Arabic is RTL; French/English LTR. Kurdish remains available in the existing interface, with explicitly marked English fallback for the new explanatory copy and no incomplete SEO language equivalents.

`scripts/build-seo.mjs` runs after TypeScript and Vite. It writes **33 complete public HTML documents** into `dist`: services, aboutus, faq, api, blog, and six existing guide slugs, each in three languages. Their substantive content, headings, navigation, language links and metadata are readable without JavaScript. The same content model renders after React starts. The catalog still requests real service data; no prices or mock services are exported. Public API documentation is available in the initial HTML, without account keys. Build does not call a live API or serialize an authenticated browser session.

The generic `index.html` shell is `noindex`. React updates the head via `runtime.ts`, removes the previous owned metadata, and sets `noindex` on every route outside the allowlist, incomplete locales, and query-bearing URLs. No query, token, service/customer/order ID, balance or user field enters metadata. Supported query routes also receive hosting `X-Robots-Tag: noindex`. Authentication and server access controls continue to protect private data; robots.txt is not an access control.

`vercel.json` explicitly serves reviewed HTML, redirects unprefixed reviewed pages to Arabic with HTTP 308, normalizes trailing slash/index.html variants, preserves existing private routes and order-detail navigation, preserves the existing client redirect for referral handling on the API server, serves static assets and returns HTTP 404 for unknown routes. It avoids a blanket 200 SPA fallback. The local `scripts/serve-built.mjs` verifies these ordered rules; it disables external/API forwarding deliberately and is not a production backend. Deploy from the customer app directory with output `dist`. On a different host, port the ordered routing rules; a generic `try_files ... /index.html` defeats 404 and initial metadata behavior.

## SEO, AEO and GEO

- Unique localized titles/descriptions, canonical URLs, four alternates (ar/fr/en/x-default), HTML lang/dir, Open Graph locale/alternates, PNG social previews and Twitter large cards. No obsolete keyword meta tag.
- Organization, WebSite, WebPage/AboutPage/FAQPage, BreadcrumbList graphs. Questions and answers are the same visible content and schema data. Breadcrumb navigation is also visible. No invented reviews, aggregate ratings, founding dates, offices, staff, client counts, prices or guarantees.
- Service schema was considered but excluded: service-detail routes contain checkout and may select private services. Do not publish Service/Offer schema without an audited public service detail and verified current data. No fabricated ContactPage route: real contact links are integrated into the existing About page.
- Short definitions, selection guidance, workflow explanations, account/funding/order FAQ and six comparison guides in the three languages. Existing archived unsupported claims are not reused in the new indexed copy.
- About identifies RSHQ through supported platform functions; its contact links reuse the existing WhatsApp and Instagram links. These are not evidence of a corporate address or legal registration. No country-specific payments or local offices are claimed.
- `robots.txt` allows useful crawlers and advertises the sitemap. Private pages stay crawlable enough for noindex to be seen; actual access requires existing authentication. `llms.txt` lists the reviewed references as optional guidance. It is not an indexing protocol or a guarantee of AI visibility.
- A single sitemap with 33 URLs and reciprocal XHTML language alternates is sufficient. No artificial lastmod timestamps, private URLs, placeholder URLs, checkout URLs or empty translations.

## Content intentionally outside the sitemap

Login/signup/email verification/password reset; dashboard/account/account level; orders and order details/bulk orders; recharge/transactions; support/notifications; assistant; affiliate/withdraw/logout; all service detail/checkout URLs. Unavailable/archived gift/cards/child-panel/profit/iOS/reviews/updates/example pages and unreviewed legacy articles remain functional but noindex. Terms remain unchanged in their original Arabic, explicitly marked `lang="ar"`, without fabricated translations or new legal text. They are noindex until content/translation review. The Arabic blog retains the original searchable archive alongside the reviewed links; French/English listings use translated reviewed content rather than Arabic fallback snippets. Direct legacy article routes remain accessible and noindex.

The existing `/` route remains the authenticated new-order entry point. It is intentionally noindex and is not redirected to a newly invented marketing homepage. `/ar/services` is the public discovery entry point. Legacy `frontend/website-preview` was not retrofitted or deployed by this task.

## Branding assets

All icons use the existing `public/mark.svg`, without redrawing the mark: `favicon.svg`, multi-frame PNG-backed `favicon.ico` (16/32), `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png` (180), `android-chrome-192x192.png`, `android-chrome-512x512.png`. `site.webmanifest` supplies ordinary icons, theme colors and standalone mode; it does not claim offline support or introduce a service worker. Three 1200×630 PNG Open Graph images (`og-ar.png`, `og-fr.png`, `og-en.png`) use the real mark and a localized service label. Production builds copy the versioned images from public/ and never launch a browser. When branding changes, run `npm run generate:branding` locally with installed Chrome to rasterize the SVG and sharing layouts, then commit the generated public SVG/ICO/PNG files before deployment. If an image is missing, the build reports its filename and the regeneration command. No remote image generation or external font download is required.

## Performance and accessibility

Existing Cairo WOFF2 fonts remain self-hosted with `font-display: swap`. Orders, finance and assistant modules load on demand; assistant CSS is split too. Initial JS gzip fell from approximately 144.7 kB to 138.8 kB; initial CSS gzip from 12.78 kB to 11.83 kB. Hashed assets receive immutable cache headers; private application entries use private/no-store. Blog covers have lazy loading where below the fold, explicit dimensions and descriptive alt text; decorative brand/review imagery remains decorative. Public copy uses semantic article/section/nav/headings and native keyboard-operable FAQ details. Mobile overflow is checked for all three service locales. No general visual redesign or blanket color changes were made.

These are implementation and local checks, not field Core Web Vitals certification. Measure actual LCP/INP/CLS in PageSpeed Insights/Search Console after deployment; CDN latency, real API data, devices and traffic affect them. The existing Vite dependency `use client` build warnings are nonfatal and remain.

## Build and verification

Production prerequisites: current project Node runtime (tested Node 26.13.1), `npm ci`, and the versioned public branding assets. Chrome and Playwright browser downloads are not required for `npm run build`. Installed Chrome (`channel: chrome`) is needed only for browser tests and the optional local `npm run generate:branding` command. This build uses Node's native TypeScript stripping for shared data modules: use Node 22.18+ or a supported newer runtime. No new runtime dependency was installed.

```powershell
cd 'frontend/customer app'
npm run build
npm run test:build # complete build with browser-tooling imports blocked
node scripts/serve-built.mjs
# In another terminal, same directory:
npm run test:seo
node tests/seo-transactions.mjs
node tests/auth.mjs
npm test
```

The test server defaults to port 5178. `SEO_TEST_ORIGIN` overrides the origin for new SEO tests; `PORT` overrides the server port. Server APIs deliberately return 503 unless intercepted by a test. Run `npm run dev` for the existing live-proxy development workflow. Do not use the verification server to make real payments.

See [SEO_VALIDATION.md](SEO_VALIDATION.md) for actual pass/fail evidence and limits, [SEO_DISCOVERY.md](SEO_DISCOVERY.md) for the pre-implementation audit and [SEO_KEYWORD_MAP.md](SEO_KEYWORD_MAP.md) for qualitative search intent.

## Adding a page

1. Implement the actual public route first. Confirm it has no account data, private service data, checkout or unsupported business claims.
2. Add its ar/fr/en title, description and meaningful localized sections to `pages` in `model.ts`. For existing guide topics, edit `blog.ts`. Do not add a missing translation as an empty placeholder or fallback to an unrelated language.
3. Render `SeoContent` in the page; select the matching model key for nested routes. Keep exactly one visible H1. If the page has additional content beyond the shared model, include it in the static builder too.
4. Add explicit public HTML/normalization/redirect rules in `vercel.json` before the filesystem and generic private fallback. Preserve query strings needed for workflows; never place them in canonical or sitemap URLs.
5. Sitemap, language alternates, social metadata and basic graph generate automatically from the allowlist. Only add a specialized schema when it accurately describes visible content.
6. Build and run both browser and no-JavaScript tests. `tests/seo.mjs` iterates the allowlist and fails when routing/static output/metadata diverges. Verify real production status codes after release.

## Adding a language

Add complete content for every advertised public page, then update `SeoLanguage`/`seoLanguages`, `i18n.ts` and its language switch labels, static builder/OG locale labels, generated assets, hosting locale patterns, language tests and text direction. Rebuild all versions together so reciprocal hreflang remains valid. Country variants require distinct, verified regional content; never infer addresses, prices or payment support. Do not add an unsupported locale to hreflang while serving another language's body.

## Verification tokens and staging

`frontend/customer app/.env.example` documents `SEO_GOOGLE_VERIFICATION`, `SEO_BING_VERIFICATION`, and `SEO_INDEXABLE`. The first two are optional public ownership tokens supplied by the provider, read at build time and HTML-escaped; blank values emit no verification tag. Set them in the build process/hosting environment. These variables are not API secrets and do not need a VITE_ prefix. The Node build script reads process.env, not Vite's .env loader: exporting environment variables or using hosting settings is required.

For staging, set `SEO_INDEXABLE=false` before building, which disables public robots metadata in static and runtime heads and outputs an empty sitemap. Also require access protection or an environment-wide X-Robots-Tag at the host. robots.txt intentionally still permits reading noindex. Production and staging should use separate builds; never publish a staging build as the production indexable output.

## External owner actions and remaining work

1. Deploy this customer app's `dist` with the checked-in route rules, and confirm https://rshqiq.com is attached to that deployment. Existing infrastructure outside this checkout was not changed.
2. Verify a Google Search Console domain property through DNS, or supply its URL-prefix meta token. Verify Bing Webmaster Tools separately; no ownership is assumed. Submit `https://rshqiq.com/sitemap.xml` to both.
3. Inspect representative ar/fr/en URLs with search-engine live inspection, Schema.org validator and supported rich-result tools. FAQ markup is for semantic consistency; no FAQ display or ranking is promised.
4. Check CDN/firewall access for Googlebot, Bingbot and OAI-SearchBot; robots.txt cannot override hosting blocks. Review actual post-deployment 200/308/404 headers and social link previews.
5. Review original legal/archived content and obtain faithful French/English translations before promoting those pages into the indexable allowlist. Confirm business identity/contact ownership and regional service/payment availability before adding further facts.
6. Use Search Console country/query data for Chad, North/Central Africa and wider language markets to validate the keyword hypotheses. No keyword-volume or competitor ranking dataset was available.

Sources: [Google language alternatives](https://developers.google.com/search/docs/specialty/international/localized-versions), [Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [Google structured data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies), [OpenAI search discovery](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt), [Vercel routing](https://vercel.com/docs/project-configuration/vercel-json).

## File inventory

Created source/config/test files: `SEO_DISCOVERY.md`, `SEO_IMPLEMENTATION.md`, `SEO_KEYWORD_MAP.md`, `SEO_VALIDATION.md`; customer app `.env.example`; `src/seo/model.ts`, `src/seo/blog.ts`, `src/seo/runtime.ts`, `src/seo/Content.tsx`, `src/seo/seo.css`; `scripts/build-seo.mjs`, `scripts/serve-built.mjs`, `scripts/generate-branding.mjs`; `tests/seo.mjs`, `tests/seo-transactions.mjs`, `tests/seo-build-config.mjs`, `tests/build-without-browser.mjs`, `tests/helpers/browser-import-guard.mjs`.

Created public files: `robots.txt`, `sitemap.xml`, `llms.txt`, `site.webmanifest`, `favicon.ico`, `favicon.svg`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`, `android-chrome-192x192.png`, `android-chrome-512x512.png`, `og-ar.png`, `og-fr.png`, `og-en.png`. Generated output: matching dist assets, 33 `dist/<locale>/<route>/index.html` documents and `dist/404.html`. Test screenshots: `qa/seo-services-mobile.png`, `qa/seo-about-ar.png`.

Modified: customer app `package.json`, `index.html`, `vercel.json`, `src/App.tsx`, `src/i18n.ts`, `src/layouts/Shell.tsx`, `src/pages/Reading.tsx`, `src/main.tsx`, `public/docs.json` (French translation), `README.md`; admin `index.html` only. The customer app was already untracked and numerous unrelated files already modified/deleted in the user's worktree; this inventory describes this task, not all of git status. No git cleanup, reset, commit or push was performed.
