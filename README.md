# DevParsi — personal site

My personal site on one Cloudflare Worker with static assets. No framework, no build step.
[فارسی](README.fa.md)

## What is here

- A link-in-bio home page with a sunset theme: profile photo, social tiles with live numbers, latest videos, posts, featured project, visitor map, Linux tip and guestbook.
- Scroll reveal animations (fade + slide up) and a light grid background. All motion is off with `prefers-reduced-motion`.
- A **showcase** page (`/shop`): product cards that only link to an external store. There is no checkout, no cart and no payment on this site.
- Projects (`/projects`) and blog (`/blog`, `/blog/<slug>`, `/blog/feed.xml`) with markdown twins (`/*.md`) and RSS. Content comes from KV `content:v1`.
- Private admin panel at `/admin` (Basic auth, password `STATS_PASSWORD`, any username).
- Guestbook, terminal, Snake game + leaderboard + achievements, visitor card, QR dialog, copy link, globe, Telegram bot, OBS overlay, FA/EN switch, SEO and agent surfaces (MCP, OpenAPI, `/llms.txt`, sitemap).
- Payments tab at `/admin?tab=payments` shows the NOWPayments IPN notification log (`/api/nowpayments-ipn`). Selling on the site was removed.

## Pages

| Path | What |
|---|---|
| `/` | Home link page (`?lang=en` for English) |
| `/projects`, `/blog`, `/blog/<slug>` | Content pages, also as `.md` |
| `/shop` | Showcase product cards with external links only (`.md` twin at `/shop.md`) |
| `/about`, `/contact`, `/privacy`, `/entities`, `/developers`, `/stats` | Info pages |
| `/admin` | Private admin panel |
| `/overlay` | OBS overlay |
| `/pricing` | Removed (404); use `/shop` for showcase products |

## Admin panel

Open `/admin` and enter `STATS_PASSWORD` as the password. Tabs:

- **Overview** — counters and quick links.
- **Profile** — edit name, tagline, about text, social handles, links and FAQ. Saved in KV as `content:v1.profile` and merged over `site.config.js`. "Reset" removes the override.
- **Showcase products** — name, description, price label, external URL (https), active flag and featured product. No checkout fields.
- **Projects**, **Posts** — create, edit, publish/draft, delete.
- **Payments** — NOWPayments IPN log (read only).
- **Guestbook** — moderate messages.
- **Backup** — download a JSON backup, restore in two steps.
- **Ads** — bottom banner.
- **Help** — notes.

## Showcase products (`/shop`)

Stored in KV as `shop:v1`:

```json
{ "products": [ { "id": "p1", "name": { "fa": "…", "en": "…" }, "desc": { "fa": "…", "en": "…" }, "priceLabel": "رایگان", "url": "https://example.com", "active": true } ], "featuredId": "p1" }
```

Cards only link to `url` in a new tab. `/shop2` redirects to `/shop` with 301.

## Set it up

You need [Node.js](https://nodejs.org) 22 or newer and a free Cloudflare account.

```bash
# put this project in a folder of your own (clone your copy of the repository)
npm install
# edit site.config.js, then open http://localhost:8787
npm run dev
# checks before deploy
npm run check
npm test
# put it online (the first time it opens a Cloudflare login)
npm run deploy
# password for /admin and /stats (10+ characters)
npx wrangler secret put STATS_PASSWORD
```

Set your domain in the Cloudflare dashboard: **Workers & Pages** → your worker → **Settings** → **Domains & Routes** → **Add** → **Custom domain**.

## Make it yours

| I want to change... | Edit |
|---|---|
| Name, texts, links, languages, colours, parts on/off | [`site.config.js`](site.config.js) — or the **Profile** tab in `/admin` |
| Logo and favicon | replace [`public/logo.png`](public) (square PNG) and run `scripts` or replace the icon files |
| Image shown when the link is shared | replace [`public/og.png`](public) (1200×630) |
| Linux tips | [`public/tips.js`](public/tips.js) |
| Design | [`public/style.css`](public/style.css), theme variables are at the top and in the sunset layer at the end |
| Page structure | [`src/home.html`](src/home.html) |
| Browser behaviour | [`public/app.js`](public/app.js) |
| Server side, API, bot | [`src/worker.js`](src/worker.js) |

Add an external link card on the home page:

```js
links: [
  { id: "blog", label: { fa: "وبلاگ", en: "Blog" }, url: "https://example.com", icon: "globe", color: "249,115,22", handle: "" }
]
```

Hide a part:

```js
sections: { snake: false, map: false, project: false }
```

## Secrets

Set them in the Cloudflare dashboard (worker → **Settings** → **Variables and Secrets** → **Secret**) or with `npx wrangler secret put NAME`. Never put a secret in a file in this project.

| Name | What it does |
|---|---|
| `STATS_PASSWORD` | 10+ characters. Opens `/admin` and `/stats` (any username) |
| `NOWPAYMENTS_IPN_SECRET` | Verifies the signature of `/api/nowpayments-ipn` |
| `USD_TO_TOMAN` | Optional fallback rate for the IPN ledger |
| `YOUTUBE_API_KEY` | Exact subscriber and video numbers |
| `GITHUB_TOKEN` | Higher GitHub API limit (no permissions needed) |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Bot token from [@BotFather](https://t.me/BotFather) and your numeric id |

To start the bot, set both Telegram secrets and `STATS_PASSWORD`, then open `https://YOUR-DOMAIN/api/telegram-setup` once and log in.

## Tests

```bash
npm run check                     # static checks (config, placeholders, links)
npm test                          # unit tests (tests/*.test.mjs)
# local end-to-end checks need a local worker:
npm run test:seed
npm run dev                       # in another terminal
npm run test:integration
npm run test:a11y                 # needs playwright browsers
```

## Problems

- **The guestbook or stats do not save:** check the KV binding `STATS_KV` (Settings → Bindings).
- **Numbers are empty:** the account must be public and written without `@`. Numbers refresh every 30 minutes.
- **The page is broken after an edit:** run `npm run check`. It is usually a missing comma or quote.

## License

Free to use and change, **not for sale**: [PolyForm Noncommercial 1.0.0](LICENSE.md) with [additional permissions](LICENSE-PERMISSIONS.md). Keep the license files and the copyright lines.
