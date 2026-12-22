# RSHQ customer app

## Customer navigation

Edit `src/config/customer-navigation.ts` to manage customer menu groups, ordering, icons and visibility. Each link has `visible: true`. Change it to `visible: false` to hide that link from both the desktop sidebar and mobile menu, including mobile search. Empty groups are omitted automatically. All nine restored links are enabled by default. Configuration changes require rebuilding and deploying the customer app. Visibility only affects these menus. Direct URLs and links within page content remain available.

Run Node 22.18+ or a supported newer runtime (tested with Node 26.13.1) from this directory. Use npm ci, then npm run dev -- --host 127.0.0.1 --port 5178. The local Vite server proxies /api/v1 to https://api.rshqiq.com/api/v1 so browser requests work without a local CORS allowance. Outside localhost, the customer app sends API requests directly to https://api.rshqiq.com/api/v1. Serve dist at the site root and rewrite application paths to index.html. Keep /api/ on the API server.

For Vercel, set the project root to this directory and deploy its `vercel.json` with the source. The SPA rewrite serves `index.html` for direct links such as `/login?next=%2F`.

The local preview uses VITE_SOURCE_CATALOG=true to request original catalog names. Remove this local flag to send the current language to catalog endpoints on servers with sufficient database connections. The preview server had two database connections per process and lifespan workers disabled for inspection. No persisted server settings were changed.

npm test runs unit checks. npm run build runs TypeScript and Vite. With the development server on port 5178 and Chrome installed, run node tests/auth.mjs for guest redirects, failed session checks, login, verification, signup and password reset. This test intercepts all API requests in the browser. Run node tests/customer-navigation.mjs for simulated customer navigation. Run node tests/flows.mjs, node tests/detail.mjs and node tests/visual.mjs separately for read-only browser checks. The local Vite proxy also forwards /ref/ to the backend for referral cookies.

The checked-in public data files are extracted editorial copy, not product or account records. Re-running scripts/content.mjs requires the adjacent original website-preview folder and WORK pointing at a workspace containing work/open.json from the local OpenAPI endpoint. The generated customer types in src/types/api.ts are a filtered contract snapshot.

## Support channels and order history

Apply Alembic revision `0041_support_channels` before enabling the admin route `/support-channels`. Staff with `admin.support.manage` can list and create channels at `/api/v1/admin/support/channels` and update or delete `/{id}` with PUT or DELETE. Writes use the session CSRF token. POST and PUT accept `{"icon":"telegram","url":"https://t.me/example"}`. The icon slug comes from `/api/v1/admin/support/channels/icons?search=telegram&page=1` (24 per page). The backend includes local Simple Icons artwork in the package. The generator in `backend/scripts/support_icons.cjs` records its source and version.

The authenticated support page reads `GET /api/v1/support/channels` and hides the links section when empty. Each result includes id, URL and the selected SVG path, title, slug and brand colour. Customer order list and detail responses include a nullable `service_name`. The dashboard reads account metrics from `/api/v1/me/account-level` and hides demo levels.

Run `node tests/support-orders.mjs` with QA_URL and ADMIN_URL pointing to the two Vite servers. Run `node tests/dashboard-layout.mjs` with QA_URL. Both tests intercept API calls. Backend coverage is in `test_admin_support_api.py` and `test_order_queries_api.py`.

## RSHQ customer assistant

Deploy the backend with Alembic revision `0042_customer_assistant` before publishing the new customer and admin builds. The new customer provider, chat data and token totals are independent of staff assistant settings and reports. Server setup uses the existing encrypted secret store (`INTEGRATION_SETTINGS_ENCRYPTION_KEYS`, a JSON mapping from key ID to base64-encoded 32-byte key, plus `INTEGRATION_SETTINGS_ACTIVE_KEY_ID`). Preserve existing keys on upgrades. For the admin preview enable `INTEGRATION_CONNECTIVITY_TESTS_ENABLED`. Staff assistant runtime activation is not required.

At `/customer-assistant` in admin, choose an OpenAI Chat Completions compatible URL including its API prefix, or an Anthropic origin without /v1. Supply the exact model, key and limits. Use a model that follows JSON instructions. The server appends /chat/completions or /v1/messages. The Read, Manage, Secrets and Test controls use the corresponding `admin.ai_settings.*` permissions. GET and PUT /api/v1/admin/customer-assistant read totals and configure the customer agent. POST /api/v1/admin/customer-assistant/test runs one isolated question. Usage is provider-reported, includes previews and groups by UTC day. Missing token counts are recorded as zero.

Customers open `/assistant`. GET /api/v1/customer-assistant loads up to 50 recent exchanges. POST sends a message with the locale. The provider receives the latest 12 exchanges (bounded text, including prior result cards) and a rolling model-generated summary. DELETE clears the customer's conversation and summary while retaining usage counts. It cannot remove data retained by the configured provider. Only use a provider appropriate for customer data.

The model suggests actions. Account data is queried with the authenticated customer ID. Recommendations use the first 60 public provider-backed results per search term and show up to three matching options. The existing quote and order screens and ticket endpoints handle explicit confirmations. POST /api/v1/customer-assistant/receipt links the resulting account-owned record to its turn. The orders and support pages remain authoritative if a receipt cannot be linked.

Run `node tests/customer-assistant.mjs` with QA_URL and ADMIN_URL pointing to local Vite servers. The browser test intercepts API requests, including charges and tickets. API tests use isolated SQLite fixtures and simulated provider responses.


Production SEO builds generate localized static HTML alongside the application. See [SEO_IMPLEMENTATION.md](docs/seo/SEO_IMPLEMENTATION.md) for deployment routing, search verification variables and tests. Use the checked-in Vercel routing rules; a catch-all 200 rewrite would defeat unknown-route 404 handling.

Production builds require no installed browser. Icon and Open Graph images are versioned files in `public/`. When changing the brand assets, run `npm run generate:branding` locally with Chrome installed and commit the generated files. Run `npm run test:build` to verify the complete build with Playwright imports blocked. Do not add browser installation to the Vercel build command.
