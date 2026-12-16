# RSHQ customer app

Run Node 22.12+ or 24+ from this directory. Use npm ci, then npm run dev -- --host 127.0.0.1 --port 5178. The local Vite server proxies /api/v1 to https://api.rshqiq.com/api/v1 so browser requests work without a local CORS allowance. Outside localhost, the customer app sends API requests directly to https://api.rshqiq.com/api/v1. Serve dist at the site root and rewrite application paths to index.html. Keep /api/ on the API server.

For Vercel, set the project root to this directory and deploy its `vercel.json` with the source. The SPA rewrite serves `index.html` for direct links such as `/login?next=%2F`.

The local preview uses VITE_SOURCE_CATALOG=true to request original catalog names. Remove this local flag to send the current language to catalog endpoints on servers with sufficient database connections. The preview server had two database connections per process and lifespan workers disabled for inspection. No persisted server settings were changed.

npm test runs unit checks. npm run build runs TypeScript and Vite. With the development server on port 5178 and Chrome installed, run node tests/auth.mjs for guest redirects, failed session checks, login, verification, signup and password reset. This test intercepts all API requests in the browser. Run node tests/customer-navigation.mjs for simulated customer navigation. Run node tests/flows.mjs, node tests/detail.mjs and node tests/visual.mjs separately for read-only browser checks. The local Vite proxy also forwards /ref/ to the backend for referral cookies.

The checked-in public data files are extracted editorial copy, not product or account records. Re-running scripts/content.mjs requires the adjacent original website-preview folder and WORK pointing at a workspace containing work/open.json from the local OpenAPI endpoint. The generated customer types in src/types/api.ts are a filtered contract snapshot.
