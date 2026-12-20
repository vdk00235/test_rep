# RSHQ SEO discovery — 2026-12-19

Recorded before implementation. Production public origin confirmed by owner: https://rshqiq.com.

- Active customer frontend: `frontend/customer app`, React 19, Vite 8, TypeScript, React Query; manually parsed routes, no routing/head library. Legacy `website-preview` is a separate archived frontend, not the deployment target of this change.
- Backend: FastAPI, SQLAlchemy/Alembic. Customer API requests go to api.rshqiq.com; local Vite proxies the same contracts. Admin: separate React/Vite application. No backend/API/auth/payment changes needed.
- Git already contains modified, deleted and untracked files, including the complete customer app. Preserve them; do not reset or clean. Root AGENTS.md is deleted in the user's working tree; no extant AGENTS.md found.
- Root resolves to private dashboard. Authentication routes: login, signup, verify-email, resetpassword. Protected routes: dashboard, account, account-level, orders, massorder, addfunds, transactions, notifications, support, assistant, affiliates, withdraw, logout. Service detail pages include checkout and may select private services: exclude all from indexable inventory.
- Public read routes: services, blog + slug, api, example, faq, aboutus, termsofuse, client-reviews, updates, child-panel, gift, ios, profit, cards. Several are archived/unavailable rather than current offerings. Only reviewed current content may be indexed; do not promote archived offers, customer counts, reviews, payment methods or availability claims.
- Existing i18n supports ar/en/fr/ku, with localStorage preference; prefix links are not retained, language switch removes prefixes. Keep Kurdish functional but exclude incomplete translations from SEO alternates. Arabic is RTL. Public unprefixed content must be deterministic.
- Existing head has only generic RSHQ title and mark.svg; no canonical, description, robots, social cards, sitemap or structured data. Unknown routes display a soft 404 after fetching content. Vercel rewrites every request to index.html.
- content.json has Arabic-only about/FAQ/terms and legacy quantitative claims. French articles are absent; some English articles are legacy copies. Avoid advertising these as translated equivalents. Preserve legal text without rewriting terms.
- Actual brand: public/mark.svg (48×48 orange rounded R mark). Covers and review portraits already local; Cairo font is self-hosted via fontsource. Reuse the actual logo for icon and sharing assets.
- Need static HTML for reviewed public pages so JS-independent crawlers can read content. Use build-time generation alongside existing Vite application; no framework migration. Keep generic SPA shell noindex and add server response rules for private/unknown paths.
- External checks: Google Search Central multilingual/localized-versions and AI optimization guidance consulted. Country demand and competitor volume are unverified; keyword map is a qualitative intent hypothesis, not measured search volume. No guaranteed AI visibility or special AI schema.

Sources: https://developers.google.com/search/docs/specialty/international/localized-versions ; https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
