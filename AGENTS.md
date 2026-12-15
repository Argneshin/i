# DevParsi — notes for AI coding tools

A personal link page on one Cloudflare Worker with static assets. No framework, no build step.

**License:** PolyForm Noncommercial with `LICENSE-PERMISSIONS.md`: changes are fine, selling is not. Keep the license files and copyright lines.

**Branding:** the visible identity is `DevParsi` (organisation `Argneshin`), Telegram `@Dev_Parsi` / `https://t.me/Dev_Parsi`. Every shell (`src/home.html`, the doc shell, `/admin`, the 404) ends with the two footer lines from `site.config.js` (`signature` directly above `copyright`); do not add other attribution. Do **not** rename the internal contracts that production depends on: the Worker name `i` in `wrangler.jsonc`, the `STATS_KV` binding, the backup `app: "aslicode"` file-format value and the `:aslicode-webhook` bot signing salt. Do not publish the source repository URL or any email address on the site (`seo.repo` and `seo.email` stay disabled/commented in `site.config.js`). `tests/brand.test.mjs` enforces this, and `tests/i18n.test.mjs` enforces translation coverage.

| Path | What |
|---|---|
| `site.config.js` | All personal settings. Public, so no secrets here |
| `src/worker.js` | Routes, API, KV, cron, Telegram bot. Fills the HTML templates from the config |
| `src/home.html`, `src/overlay.html`, `src/404.html` | Templates with `{{key}}` placeholders (see `renderHome` / `handleOverlay` / `fill`) |
| `public/` | Served as is: `style.css`, `app.js`, `grid.js`, `tips.js`, `world-map.js`, `logo.png`, `og.png`, icons |
| `wrangler.jsonc` | KV binding `STATS_KV`, cron every minute, assets folder |

## Content and profile

- Content pages `/projects`, `/blog` (`/blog/<slug>`, `/blog/feed.xml`, `.md` twins) and `/entities` are server-rendered from KV `content:v1`. Everything is edited at `/admin` (Basic auth with `STATS_PASSWORD`, tabs via `?tab=`), which posts to `/api/content`. Never write KV by hand. `saveContent()` clears the page cache.
- **Profile overrides**: the **Profile** tab saves `content:v1.profile` with name, tagline, description/about, fullName, jobTitle, title, seoDescription, city, social handles, accent colours, links and FAQ. At the start of every request `applyProfile(env)` merges it over `BASE_SITE`, recomputes the derived module variables (`refreshSite()`: `LINKS`, `SOCIAL`, SEO, FAQ, footer, stat labels, bot menu) and clears `pageCache`. `profile.reset` deletes the override.
- Theme: sunset palette. Base tokens are at the top of `public/style.css`; the "Sunset theme layer" at the end sets the warm gradient, light grid, profile photo ring, hero card and scroll-reveal rules. `public/grid.js` uses sunset colours (`LZ_GRID.setTheme(a1, a2)` from `SITE.accent`).
- Scroll reveal: `app.js` adds `.reveal` to grid cards and footer blocks and `.in` when an `IntersectionObserver` sees them. `.reveal:not(.in)` hides them only under `prefers-reduced-motion: no-preference`. The language switch and achievements button still fade while scrolling down (`html.scroll-down`).
- Showcase page `/shop` (and `/shop.md`) reads KV `shop:v1`: `{ products: [{ id, name{fa,en}, desc{fa,en}, priceLabel, url, active, created }], featuredId }`. Cards only link to `url` (https, new tab). There is no checkout, cart, order or payment on the site; do not add one. `/shop2` is a 301 to `/shop`. Product CRUD is in `/admin?tab=products` (action names `product.save`, `product.toggle`, `product.del`, `product.featured`). The featured product card on the home page is filled from `shop:v1` in the home handler.
- Payments: only the NOWPayments IPN log remains. Route `/api/nowpayments-ipn`, verified with `src/payments.js` against the Cloudflare secret `NOWPAYMENTS_IPN_SECRET` (optional `USD_TO_TOMAN`), ledger in `LockDO` (`src/lockdo.js`), log rows via `src/ipnlog.js` and ledger totals in `LockDO` via `ledgerAdd/ledgerSum/ledgerConsistency`. `/admin?tab=payments` shows `ipnAdminBoxes`. Removed: NoaPay checkout, orders, Daramet, pricing page, donate bar.
- No email address is shown anywhere. `/contact`, `/about`, `/privacy` and FAQ texts avoid email, repository and Daramet mentions.

## Code rules

- The browser gets its settings from `window.SITE` (`clientSite()` in the worker). `off('part')` in `app.js` tells if a part is off; CSS hides it with `.off-<part>` on `<body>`.
- `/entities`, `/entities.md` and `/keywords.txt` come from `src/lexicon.js`; update that file, not the generated output.
- Developer surface (public, read-only, no key): `/developers` (+ `.md`), `/openapi.json`, `/.well-known/api-catalog`, `/ask` (NLWeb), `/api/sandbox/echo`, `/.well-known/agent-skills/index.json` (lists `public/skills/*.md`), `/.well-known/agent-card.json`, `/auth.md`. Keep `/llms.txt`, `/index.md`, sitemap and `handleLlms` in sync when adding a route.
- `getContent()` caches for 15s; `publishedOnly()` hides drafts on every public surface. Restore is two steps (`content.preview` → `/admin/restore?token=…` → `content.restore`), with `content:pre-restore:v1` saved first.
- Rate limits use `overLimit()` and are **async**: always `await` it. Values in HTML go through `escHtml`, values in scripts through `scriptJson`.
- Texts exist in `fa` and `en` (`I18N` in `app.js`). Add both. RTL: use logical CSS properties. Dialogs are native `<dialog>`.
- KV free plan: 1,000 writes a day; see `trackClick`. Workers: never share a promise between requests (`memo()` caches values only). Bot texts are Persian.
- Pure helpers (unit-tested): `src/backup.js`, `src/restore.js`, `src/net.js`, `src/auth.js`, `src/http.js`, `src/payments.js`, `src/domain.js`, `src/lock.js`, `src/lockdo.js`, `src/ipnlog.js`, `src/backup-crypto.js`.
- Before finishing: `npm run check`, then `npm test`, then `npm run dev` and look at `/`, `/?lang=en`, `/shop` and `/overlay?demo=1`.
