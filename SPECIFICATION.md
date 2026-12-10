# SPECIFICATION: starhold-site

| | |
|---|---|
| Repo name | starhold-site (local checkout name; the GitHub repo is `Starhold`) |
| GitHub remote | `git@github.com:Quadstronaut/Starhold.git` (public, generated mirror) |
| Commit described | `491da500ed4994e6f412e8a8a66f60f6d636fbba` (origin/master) |
| Date | 2026-12-09 |

Describes the code as it is, not as planned. Verified against the code at the commit above (third pass, 2026-12-09, after the mirror added share cards and per-product hero art); statements that could not be confirmed from this repo carry UNVERIFIED.

## 1. Summary

This repo holds the public Starhold websites. It is a read-only mirror: a bot copies `apps/` and `README.md` from a private source repo on every change; per README.md:216 the repo is generated and problems go to hello@starhold.dev (commit subjects "chore(mirror): sync apps/ and README from private source @ <sha>").

- **Storefront** (`apps/storefront`): starhold.dev. SvelteKit app (`@sveltejs/kit ^3.1.1`, Svelte 5) on `adapter-node`. Live. It sells nothing itself; it lists products, prices and legal text, and takes contact messages. Every page also carries a link-preview (share) card.
- **Docs** (`apps/docs`): starhold.fyi. Astro Starlight static site. Live (per README).
- **Fleet status shell** (`apps/status`): static page for status.starhold.fyi that reads a Gatus JSON API. Live (per README).
- **Hangar** (`apps/hangar`): retired launcher page, kept in git, not deployed (apps/hangar/README.md).

Who it is for: visitors and customers of Starhold (one person, Quadstronaut; legal entity Copper Jerky LLC). Version: storefront `0.0.1`, docs `0.0.1` (no real versioning). Status: the launch switch `LAUNCHED = true` (apps/storefront/src/lib/launch.ts:16), so the storefront shows "sign in and buy" wording. Where each app is hosted is UNVERIFIED in this repo (deploy files are not mirrored).

## 2. Scope and non-goals

In scope: the marketing and pricing site, legal pages, changelog and feed, contact and DysonSphere-interest intake, Peridot policy pages, the docs site, a status page shell.

Not in this repo (named by the code and README as living elsewhere):
- The four products (Solatype, Heliostat, Umbermark, Zenithmark), Starbot, Shush, Echo, Starhold Account ("Starship"). README.md:198.
- Checkout and payments. The storefront has no cart; `/cart`, `/api/checkout`, `/api/stripe/webhook` all 301 to `/` (redirects.ts:3-21).
- Sign-in. Links go to `https://starship.starhold.app` (launch.ts:24).
- Deploy tooling: `deploy/`, `brand/`, `docs/shared/` are referenced by code and tests but are not in this repo (see section 15).

## 3. Users and use cases

- Visitor: read what each product is, its status label and price; view by audience (`/for/home`, `/for/small-business`, `/for/teams`) or as one table (home page); open `/pricing`, `/products`.
- Prospect: type a domain into the hero form, which opens Zenithmark with the domain filled in.
- Customer or visitor: send a contact message (`/contact`) or ask to be told when DysonSphere opens (`/dysonsphere`).
- Reader: read legal text (`/legal/*`), the changelog (`/changelog`, RSS), security.txt.
- Peridot user: read the app's privacy policy, terms and data-deletion page.
- Starhold Account release gate (a robot): fetches `/legal/<name>.txt` and compares a sha256.
- Operator: exports, closes and purges contact messages with npm scripts.

## 4. Architecture

```mermaid
flowchart LR
  V[Visitor browser] --> SF[storefront: SvelteKit adapter-node, port 3000]
  V --> DOC[docs: static Astro build]
  V --> ST[status shell: static HTML + status.js]
  ST -->|GET /api/v1/endpoints, same origin| G[Gatus API on that host: UNVERIFIED]
  SF -->|POST /api/intake, /api/dysonsphere| DB[(SQLite data/contact.sqlite, age-encrypted rows)]
  SF -->|notice only: id + service| DH[Discord webhook]
  SF -. gate fetches .txt .-> SHIP[Starhold Account]
  OP[Operator npm scripts] --> DB
```

- Storefront runtime: Node 22 container (`node build`), env read through `$app/env/private` (src/env.ts). Pages are server-rendered Svelte; one server hook; three API endpoints (`/api/intake`, `/api/dysonsphere`, and `/api/qnix` as an alias) plus three legal text endpoints, a feed and a sitemap (eight `+server.ts` files).
- Content is code: copy, catalog, prices, labels, changelog and legal text live in `src/lib` as TypeScript and Svelte. Two constant switches change wording site-wide: `LAUNCHED` and `YEARLY_PLANS`, plus `STARBOT_AVAILABLE`.
- Share cards: `src/lib/share.ts` plus a hook in `hooks.server.ts` (section 6, FR-SHARE).
- Storage: one SQLite file, written by the server, never decrypted by it.
- Docs: Astro build to static `dist/`. Status shell: hand-written static files.

## 5. Repository map

| Path | Purpose |
|---|---|
| `README.md` | Public README for all Starhold products (not just this repo). Overwritten by the mirror bot. |
| `renovate.json` | Renovate `config:recommended`. |
| `.gitignore` | Ignores env files, build output, `.superpowers/`, `.playwright-mcp/`. |
| `apps/storefront/` | starhold.dev SvelteKit app. |
| `apps/storefront/src/routes/` | Pages and endpoints (section 7). |
| `apps/storefront/src/lib/content/` | `copy.ts` (all marketing text), `catalog.ts` (audiences, packages, open source, not-yet list), `changelog.ts`, `changelog-feed.ts`, `evidence.ts` + `evidence.json`, `stats.json`, `xml-check.ts`. |
| `apps/storefront/src/lib/` | `launch.ts`, `yearly.ts`, `starbot.ts`, `labels.ts`, `availability.ts`, `nav.ts`, `site-links.ts`, `redirects.ts`, `sitemap.ts`, `heroes.ts`, `hero-svg.ts`, `share.ts`, `errors.ts`, `products.ts`; hero manifests `hero-pool.json` (dev) and `hero-pool-{peridot,dysonsphere,shush}.json`. |
| `apps/storefront/src/lib/server/` | `contact-store.ts`, `contact-export.ts`, `retention.ts`, `rate-limit.ts`, `discord.ts`, `hero-load.ts`. |
| `apps/storefront/src/lib/legal/` | Three legal documents, each in a `prelaunch` and a `launched` Svelte file; `text.ts` renders plain text. |
| `apps/storefront/src/lib/peridot/` | Peridot policy Markdown, tiny Markdown renderer, page content and flag file. |
| `apps/storefront/src/lib/components/` | Svelte components (header, footer, forms, product views, hero art, FAQ). |
| `apps/storefront/src/acceptance/` | Vitest "acceptance" suites A1-A6, P2, P3 (design, voice, evidence, IA, legal). |
| `apps/storefront/e2e/` | Playwright specs (8 files) and a home-page screenshot baseline (win32 only). |
| `apps/storefront/scripts/` | `contact-purge.ts`, `contact-export.ts`, `contact-close.ts`, `gen-stats.mjs`, `count-tests.mjs`. |
| `apps/storefront/static/` | `products.json`, `robots.txt`, `.well-known/security.txt`, error-page art and manifests (`errors/<code>/`), hero art (`heroes/{dev,peridot,dysonsphere,shush}/`: chatgpt, gemini and, in some pools, grok AVIF/WebP plus `opus.svg`, and a manifest), share-card PNGs (`og/{dev,peridot,dysonsphere,shush}.png`), fonts (IBM Plex, Michroma, OFL licences), favicons, `mark/` logo set, `work/` Shush screenshots. |
| `apps/storefront/src/routes/pricing/golden/` | `pricing-switch-off.json`, the golden copy the pricing page must match while `YEARLY_PLANS` is off. |
| `apps/storefront/Dockerfile` | Two-stage Node 22 Alpine image. |
| `apps/docs/` | starhold.fyi Astro Starlight site; content under `src/content/docs/`; `_drafts/qnix/` is not built. |
| `apps/docs/tests/fleet-docs.test.mjs` | Static checks over `dist/` (node:test). |
| `apps/status/` | Static status page: `index.html`, `_s/status.js`, shared fleet CSS, fonts, marks. |
| `apps/hangar/` | Retired launcher. Not deployed. |

## 6. Functional requirements

Tags: [implemented] [partial] [flag-off] [docs-only]. Paths are under `apps/storefront/` unless stated.

### Home, audiences, pricing, products (FR-SITE)
- FR-SITE-01: `/` renders the home page with a randomly chosen hero from the hero pool, picked on the server per load; `?hero=<id>` forces one entry. `src/routes/+page.server.ts:5`, `src/lib/heroes.ts:47`. [implemented]
- FR-SITE-02: The home page shows every product two ways, "By who it's for" and "Everything" (one table), with a switch that remembers the choice in `localStorage` key `starhold-product-view` and puts it in the URL hash; without JavaScript both views show. `src/lib/components/ProductViews.svelte:13-42`, e2e `features.spec.ts:39,79`. [implemented]
- FR-SITE-03: `/for/<audience>` renders one page per entry in `AUDIENCES` (`home`, `small-business`, `teams`); an unknown id returns 404. `src/routes/for/[audience]/+page.server.ts:8`. [implemented]
- FR-SITE-04: Header and footer links are generated from `AUDIENCES` plus Pricing, Products, Docs. `src/lib/nav.ts:19`. [implemented]
- FR-SITE-05: `/pricing` renders one table row per product from `serviceItems`; each price line is the product's availability line, not typed on the page. `src/routes/pricing/+page.svelte:24-60`, `src/lib/availability.ts`. [implemented]
- FR-SITE-06: While `YEARLY_PLANS = true`, `/pricing` appends a yearly-price sentence per product (ten months for twelve) and a Suite yearly suffix. `src/lib/yearly.ts:17,52`. [implemented]
- FR-SITE-07: `/pricing` and `/for/teams` show a "What I don't do yet" list built from `NOT_YET`. `src/lib/content/catalog.ts:314`. [implemented]
- FR-SITE-08: `/products` lists every product with status and address plus "Check it yourself" evidence links; while `LAUNCHED` it also shows the `SUITE_LINE` as a link to the Starship subscriptions page. `src/routes/products/+page.svelte`, `catalog.ts:335`. [implemented]
- FR-SITE-09: The home hero has a plain GET form that opens `https://domainscanner.starhold.app/?domain=<typed>`; the browser checks only the shape (required, max 253 characters, one dot, no spaces); the storefront server validates nothing and loads nothing from Zenithmark. `src/lib/content/copy.ts:98-106`, `src/lib/components/HeroDomainCheck.svelte`. [implemented]
- FR-SITE-10: The home page emits FAQPage JSON-LD built from the same `faq.items` array it renders as `<details>`. `src/routes/+page.svelte:33`, e2e `a5-presence.spec.ts:129`. [implemented]
- FR-SITE-11: `/shush` renders the Shush page, opening with a Shush hero from its own pool, and no link to other Starhold products. `src/routes/shush/+page.svelte`, acceptance A6. [implemented]
- FR-SITE-12: `/account` renders a static stub that points to the Starship URL; the header never links to the stub. `src/routes/account/+page.svelte`, acceptance A4.13. [implemented]
- FR-SITE-13: `/dysonsphere` renders the interest page with the notify form and a DysonSphere hero from its own pool. `src/routes/dysonsphere/+page.svelte`. [implemented]
- FR-SITE-14: Open-source section lists Peridot and Circle with "source coming soon", no repo link and no ask. `catalog.ts:291-307`, e2e `features.spec.ts:105`. [implemented]
- FR-SITE-15: Status labels come from one fixed vocabulary in `labels.ts`; `labelFor(id)` throws for an unknown product id. `src/lib/labels.ts:67`. [implemented]
- FR-SITE-16: The same server-side hero pick (`loadHero(url, pool)`, `?hero=<id>` forces) runs on `/pricing`, `/products`, `/changelog` and `/for/<audience>` (pool `dev`, same as `/`), and on `/peridot`, `/dysonsphere` and `/shush`, each with its own pool (`HERO_POOLS` in `heroes.ts`, manifests `hero-pool-<name>.json`, files under `static/heroes/<name>/`, rendered by `ProductHero.svelte`); client-side navigation re-asks the server, so each visit re-rolls. `src/lib/server/hero-load.ts`, `src/lib/heroes.ts:33-41`, each route's `+page.server.ts`. [implemented]
- FR-SITE-17: The footer renders the header links plus Open source (`/#open-source`), Fleet status (status.starhold.fyi), Outage reader (starholdsoftware.github.io/status-reader), Changelog and Contact; a legal row (Terms, Privacy, Refunds); and one "Back the work" Patreon link. `src/lib/nav.ts:43-68`. [implemented]
- FR-SITE-18: Every product shows one availability line from `AVAILABILITY` (launched values: Umbermark free scans, $5 report, Solo/Pro/Agency $5/$19/$49; Zenithmark free scorecard, monitoring $5 or $19; Solatype ("render") Hobby/Pro/Scale $5/$19/$49; Heliostat ("status") Private/MSP $5/$19; Echo free; Shush open; DysonSphere interest form only); `availabilityFor(id)` throws for an unknown id. A separate `SUITE_LINE` states the $49 Suite. `src/lib/availability.ts:17-47`. [implemented]
- FR-SITE-19: `/contact?product=<id>` preselects a product only when the id is in `contact.products`; any other value is ignored. `src/routes/contact/+page.ts:19-21`. [implemented]

### Share cards (FR-SHARE)
- FR-SHARE-01: Every storefront page gets Open Graph and Twitter card tags: the root layout writes `og:type`, `og:site_name`, `og:url`, `og:image` (+ width 1200, height 630, alt) and `twitter:card/image/image:alt` from `shareMeta(pathname)`; the card is `/og/<card>.png` on `SITE_URL`, with the product's own card on `/peridot`, `/dysonsphere`, `/shush` and their sub-pages and the site card (`dev`) everywhere else. `src/lib/share.ts`, `src/routes/+layout.svelte`, e2e `share.spec.ts:9`. [implemented]
- FR-SHARE-02: `hooks.server.ts` copies `og:title` and `og:description` into the chunk of the response that holds `</head>`, from the page's own `<title>` and `<meta name="description">` (the home description when a page has none); a head that already has `og:title` is left alone. `src/hooks.server.ts:14-20`, `share.ts` `withShareText`, `share.test.ts`. [implemented]
- FR-SHARE-03: The docs site writes the same card tags for every page (image `https://starhold.fyi/og/fyi.png`, a site-wide fallback description) and the status shell has them hand-written in `index.html` (image `https://status.starhold.fyi/og/status.png`); a docs test checks tags, host and the PNG size 1200x630. `apps/docs/astro.config.mjs`, `apps/docs/tests/fleet-docs.test.mjs:244`, `apps/status/index.html:9-19`. [implemented]
- The PNGs are generated by `brand/og/render-og.mjs` and copied by `brand/check-drift.mjs --write` (not in this repo; UNVERIFIED).

### Launch and feature switches (FR-SW)
- FR-SW-01: `LAUNCHED` (`true`) picks launch wording everywhere through `pick(off, on)`: header shows "Create account" and "Sign in" to the Starship URL, CTA is "Get started", legal text is the `launched` set, labels and availability lines use launch values. `src/lib/launch.ts:16-21`, `nav.ts:28-41`. [implemented]
- FR-SW-02: With `LAUNCHED`, `/invite` answers 307 to `/#services`, and `/contact?intent=invite` answers 307 to `/#services`. `routes/invite/+page.ts:11`, `routes/contact/+page.ts:17`. [implemented]
- FR-SW-03: With `LAUNCHED`, `/api/intake` accepts only `kind = contact`; `invite` is refused with 400. `routes/api/intake/+server.ts:17`. [implemented]
- FR-SW-04: `STARBOT_AVAILABLE = true` makes the Starbot card link to `https://dash.starhold.app` and reads "Open: free to add; Plus $5, Pro $19 a month, two servers each". `src/lib/starbot.ts:14-25`. [implemented]
- FR-SW-05: The pre-launch variants (invite form page, `*.prelaunch.svelte` legal text, `LAUNCHED=false` strings) remain in the code and are exercised by tests. `src/lib/legal/index.ts:23`, `src/acceptance/p3-legal-prelaunch.test.ts`. [flag-off]
- FR-SW-06: With `YEARLY_PLANS = false` the pricing page must render byte for byte as the committed golden copy `routes/pricing/golden/pricing-switch-off.json`; `noteWithYearly` and `suiteYearlySuffix` return the unchanged note and `""`. `src/routes/pricing/pricing.yearly.test.ts`, `yearly.ts:59-70`. [flag-off]
- FR-SW-07: The status label vocabulary has five values before launch and five after (`Open · free`, `Open`, `Open · paid plans`, `In development`, `Retired`); with `LAUNCHED` the four paid products and Starbot read `Open · paid plans` and Starhold Account reads `Open`. `src/lib/labels.ts:17-65`. [implemented]

### Contact and interest intake (FR-INT)
- FR-INT-01: `POST /api/intake` takes JSON `{kind,name,email,message,product,website}`. A non-empty `website` (honeypot) returns `{ok:true}` and stores nothing. `+server.ts:28-31`. [implemented]
- FR-INT-02: `/api/intake` rate limits per client address: 5 requests per 10 minutes, then 429. `rate-limit.ts:9-10`, `+server.ts:32`. [implemented]
- FR-INT-03: `/api/intake` returns 503 and stores nothing when `CONTACT_AGE_RECIPIENT` is empty (fail closed). `+server.ts:34`. [implemented]
- FR-INT-04: A contact message needs a valid-looking email and a message of 10 to 4000 characters; name is cut to 100 characters; the product must come from the site's own list or is dropped. `+server.ts:35-47,53`. [implemented]
- FR-INT-05: Name, email and message are JSON-encoded, encrypted with `age` to the public recipient, and stored as a BLOB; only product, kind, status and timestamps are plaintext. `contact-store.ts:19-35,64-73`. [implemented]
- FR-INT-06: If `DISCORD_WEBHOOK_INTAKE` is set, a notice with only the ticket number (and the service label for invites) is posted; a Discord failure is logged and does not fail the request. `+server.ts:64-70`, `discord.ts:18-21`. [implemented]
- FR-INT-07: `POST /api/dysonsphere` takes `{email,website}`, applies the same honeypot, rate limit and fail-closed rules, rejects emails over 254 characters, and stores an age-encrypted row in `qnix_interest` with no Discord relay. `routes/api/dysonsphere/+server.ts`. [implemented]
- FR-INT-08: `POST /api/qnix` is an alias that re-exports the DysonSphere handler. `routes/api/qnix/+server.ts:3`. [implemented]
- FR-INT-09: Rate-limit state is in memory only; every check sweeps expired addresses and a unref'd timer sweeps when idle, so no address outlives 10 minutes. `rate-limit.ts:16-52`. [implemented]
- FR-INT-10: The contact form works over `fetch` only; the page shows email, a voicemail number with a "not answered" note, and a Discord link. `routes/contact/+page.svelte`, `IntakeForm.svelte:35`. [implemented]
- FR-INT-11: The contact and DysonSphere forms need JavaScript to submit (`<form onsubmit>`, no `action`, the POST is a `fetch`); the pages render without it, but a no-JS submit sends nothing. `IntakeForm.svelte:35,62`, `DysonsphereForm.svelte:16,36`. [partial]

### Operator scripts (FR-OPS)
- FR-OPS-01: `npm run contact:export` writes an age-armored bundle of all rows (ciphertext base64) to stdout; exits 2 without `CONTACT_AGE_RECIPIENT`. `scripts/contact-export.ts`, `contact-export.ts:8`. [implemented]
- FR-OPS-02: `npm run contact:close -- <id> [reason]` marks an open message closed (starts its 90-day clock); exit 1 if no open message has that id, exit 2 if the id is not a positive integer. `scripts/contact-close.ts`. [implemented]
- FR-OPS-03: `npm run contact:purge` deletes messages 90 days after `closed_at` or 12 months after `created_at`, and DysonSphere rows after 24 months; prints counts only. `retention.ts:7-30`. [implemented]
- FR-OPS-04: Nothing in the repo schedules the purge. The Dockerfile only ships the scripts. `Dockerfile:16-18`. [partial] Scheduler UNVERIFIED.
- FR-OPS-05: `npm run stats` regenerates `stats.json` from the real unit and e2e test counts, and refuses if the run and list counts disagree. `scripts/gen-stats.mjs`. [implemented]
- FR-OPS-06: All three contact scripts open the DB at `CONTACT_DB_PATH` or `data/contact.sqlite` without SvelteKit (relative imports, run under `tsx`); the export is meant to be redirected to a file (`npm run contact:export > inbox.age`) and decrypted elsewhere. `scripts/contact-*.ts`, `contact-store.ts:9`. [implemented]
- FR-OPS-07: Committed `stats.json` today: 36 unit test files / 331 unit tests, 8 e2e spec files / 82 e2e tests, 413 total. `src/lib/content/stats.json`. [implemented] (counts as committed; not re-run for this spec)

### Legal, security and discovery files (FR-LEG)
- FR-LEG-01: `/legal/terms`, `/legal/privacy`, `/legal/refunds` render from `documents`, which `pick`s the launched or prelaunch component. `src/lib/legal/index.ts:23-27`. [implemented]
- FR-LEG-02: `/legal/{terms,privacy,refunds}.txt` return deterministic `text/plain` from the same component, with `cache-control: public, max-age=300` and `x-robots-tag: noindex`; the Starship gate hashes the body hourly. `src/lib/legal/response.ts`, `text.ts:94`. [implemented] Gate side UNVERIFIED.
- FR-LEG-03: `/.well-known/security.txt` is a static file (contact `security@starhold.dev`, expires 2027-11-20). `static/.well-known/security.txt`, `src/lib/security-txt.test.ts`. [implemented]
- FR-LEG-04: `/robots.txt` allows all and points to `/sitemap.xml`. `static/robots.txt`. [implemented]
- FR-LEG-05: `/sitemap.xml` is generated from the route tree; dynamic routes need an expander (only `/for/[audience]`); `/invite` is excluded while `LAUNCHED`; only `/changelog` carries a `lastmod`. `src/lib/sitemap.ts`. [implemented]
- FR-LEG-06: Every page loads from one host and sets no cookie; `/api/intake` responses carry no `Set-Cookie`. e2e `privacy.spec.ts:25,47`. [implemented]
- FR-LEG-07: A unit test holds `security.txt` to: a Contact line, exactly one Expires in the future and under a year away, Preferred-Languages, an https Canonical for this host, no link to a missing page, plain ASCII with LF endings. `src/lib/security-txt.test.ts`. [implemented]
- FR-LEG-08: `legal.test.ts` pins the sha256 of each launched legal text as the release gate computes it (LF, outer blank lines and trailing whitespace stripped); any wording change fails the test until the hash is re-approved. `src/lib/legal/legal.test.ts:61-77,115`. [implemented]

### Changelog (FR-LOG)
- FR-LOG-01: `/changelog` lists `CHANGELOG` newest first; each entry has a stable id (date + title slug) used as anchor. `changelog.ts:123`. [implemented]
- FR-LOG-02: `/changelog/rss.xml` serves RSS 2.0 (5-minute cache) built from the same list. `changelog-feed.ts`, route `+server.ts`. [implemented]

### Redirects and errors (FR-NAV)
- FR-NAV-01: The server hook answers 301 for every path in `REMOVED_PATHS` (to `/`) and `MOVED_PATHS`, ignoring trailing slashes; `/qnix/*` goes to `/dysonsphere`. `hooks.server.ts:12-13`, `redirects.ts:41-47`. [implemented]
- FR-NAV-02: Error pages render the shared Starhold error set (copy from `error-copy.json`, art from `static/errors/<code>/`), pick a random image on mount (`?img=<id>` forces), and carry `noindex`. `+error.svelte`, `errors.ts`. [implemented]
- FR-NAV-03: Codes with a manifest and art: 400 401 403 404 405 410 429 500 502 503 504. Each pool has chatgpt, grok and gemini rasters; every code except 429 also lists an `opus` SVG first. 429's manifest lists no SVG, so the missing `opus.svg` there is consistent, not a gap. Any other code gets the `default` copy and no image. `static/errors/`, `errors.ts:54-60`. [implemented]
- FR-NAV-04: Error pages carry four "where to go next" links (home, `/products`, status.starhold.fyi, `/contact`); with `LAUNCHED`, entries under `launched` in `error-copy.json` replace the normal copy for the same code (the 401 sign-in line). `src/lib/errors.ts:34-51`. [implemented]

### Peridot pages (FR-PERI)
- FR-PERI-01: `/peridot` is a static page with a Peridot hero from its own pool (a `ProductHero`, the only `<img>` allowed): what it is, why, "Coming to Google Play" (while `PERIDOT_PLAY_URL` is null), thanks to patrons, one Patreon link. `routes/peridot/+page.svelte`, `page-content.ts:15`. [implemented]
- FR-PERI-02: `/peridot/privacy`, `/peridot/terms`, `/peridot/delete` render committed Markdown through a strict renderer that throws on syntax outside its subset. `markdown.ts`, `peridot.test.ts`. [implemented]
- FR-PERI-03: The download and "official sources" block renders only if `PERIDOT_DOWNLOAD_ENABLED` is true; it is false, and a test refuses `true` while release values are null. `page-content.ts:23`, `PeridotDownload.svelte`. [flag-off]
- FR-PERI-04: `/peridot` links `/peridot/feedback` with a full page load; the form is served by another app. No route exists in this repo. `routes/peridot/+page.svelte:56`; the committed Peridot privacy text says the web form is at `/peridot/feedback`, and a code comment says it is served by the feedback collector. [partial] Serving app UNVERIFIED.
- FR-PERI-05: The footer hides "Back the work" on `/peridot` and below. `routes/+layout.svelte:32`. [implemented]

### Evidence and claims gate (FR-EVD)
- FR-EVD-01: A marketing fact must carry an evidence id through `ev()`, which throws for an unknown or `pending` id, so an unverified claim fails the build. `evidence.ts:35-44`. [implemented]
- FR-EVD-02: Test counts shown on the home page come from `stats.json`; acceptance A3.7 recomputes them and fails on drift. `a3-evidence.test.ts:160`. [implemented]
- FR-EVD-03: Acceptance suites enforce voice (first person singular, no team "we", A2.4), no third-party hosts (A1.10, A6), no price in the home hero (A4.7), a deterministic home h1 of at most 70 characters (A4.6), no accent word in an h1 (A1.15), contrast and token rules (A1.1, A1.5, A1.8). One h1 per page is enforced by e2e B5.1, not the acceptance suites. `src/acceptance/*`, `e2e/redesign.spec.ts:260`. [implemented]

### Catalog file (FR-CAT)
- FR-CAT-01: `/products.json` is served as a static file listing only Shushgame and DysonSphere. `static/products.json`, e2e `smoke.spec.ts:15`. [implemented]
- FR-CAT-02: `parseCatalog` validates a catalog object (required fields, status, pricing model) and sorts by `order`. Nothing outside tests imports it. `src/lib/products.ts:20`. [partial] (dead code in app)

### Docs site (FR-DOC)
- FR-DOC-01: Astro builds a Starlight site with a Start here link and sidebar groups Services, Starbot, Shush, Open Source, Build log (autogenerated from directories `services`, `starbot`, `shushgame`, `open-source`, `log`). `apps/docs/astro.config.mjs:83-92`. [implemented]
- FR-DOC-02: Retired pages are Astro redirects (meta-refresh stubs): `/qnix` and `/qnix/{architecture,build-chronicle,hosting,tenancy-security}` go to starhold.dev/dysonsphere, `/services/qnix` to `/services/dysonsphere`, `/bots/features` and `/bots/ordering` to `/`. Per the code comment the real 301s live in `deploy/Caddyfile.vps`, which is not in this repo (UNVERIFIED). `astro.config.mjs:12-21`. [partial]
- FR-DOC-03: Docs content: a services index and one page per service (DysonSphere, Echo, Solatype, Shush, Starbot, Heliostat, Umbermark, Zenithmark), Starbot Feeds, four Shush manual pages, QuadClicker, five build-log entries (latest 2026-11-14). `apps/docs/src/content/docs/`. [implemented]
- FR-DOC-04: Docs are dark only, with no theme picker, no third-party hosts and no colour literals outside `:root`. `tests/fleet-docs.test.mjs:32-70`. [implemented]
- FR-DOC-05: `_drafts/qnix/*` are kept but not built. `astro.config.mjs:9`. [docs-only]
- FR-DOC-06: Starlight components are overridden by local ones (ThemeProvider, ThemeSelect, SiteTitle, Header, Hero, Footer, Sidebar); header and footer fleet links come from `src/fleet-nav.json` (Store, Docs, Status, Products, legal links, Discord, "Get started" CTA). `astro.config.mjs:37-45`, `tests/fleet-docs.test.mjs:81-89`. [implemented]
- FR-DOC-07: The docs splash hero picks one entry of `src/hero-pool.json` in the browser via the same-origin `/heroes/hero-pool.js` (`?hero=<id>` forces; `<noscript>` shows the first entry). `src/components/Hero.astro:15-64`, `public/heroes/`. [implemented]
- FR-DOC-08: The splash shelf and each service page print an availability line; the docs test compares them with `docs/shared/availability.json` (not in this repo) and checks the checkout notice, "what Open means", export/delete wording by launch state, Shush retention wording and Starbot keep/delete wording. `src/content/docs/index.mdx:28-33`, `tests/fleet-docs.test.mjs:176-243`. [implemented] (test cannot run here; see section 15)
- FR-DOC-09: Pagefind search indexes only `main[data-pagefind-body]`; the fleet footer and closing band opt out. `tests/fleet-docs.test.mjs:91-124`. [implemented]
- FR-DOC-10: Docs pages are held to the voice rules (no team "we", no banned lexicon, no "build/support team", no "incident history", no Patreon link, no "Starhold Software", say "Shush" not "Shushgame"), dated build-log entries from June and July 2026 excepted. `tests/fleet-docs.test.mjs:126-233`. [implemented]

### Status shell (FR-STAT)
- FR-STAT-01: `apps/status/_s/status.js` polls `/api/v1/endpoints/statuses?page=1&pageSize=50` on its own origin (10 s timeout, no cache, no credentials), groups endpoints (Sites, Products, Services), and never shows "Up" for stale, missing or unreachable data; freshness uses the server clock from the `Date` header. `status.js:5-81`. [implemented]
- FR-STAT-02: On fetch failure it backs off 60, 120, 300 seconds. `status.js:8`. [implemented]
- FR-STAT-03: The Gatus backend, endpoint list and deploy are not in this repo. [docs-only]
- FR-STAT-04: On the first good poll, every fifth good poll and the first good poll after a failure, it fetches per endpoint the 24h, 7d and 30d uptime and the 24h response time (`/api/v1/endpoints/<key>/uptimes/<d>`, `/response-times/24h`); a bad value shows "—"; after a failure the figures are stamped "as of <time>". `status.js:224-262,282`. [implemented]
- FR-STAT-05: A good poll repeats every 60 s; polling stops while the tab is hidden and resumes on return; a Refresh button polls at once. Overall state: Major outage when at least half the checks are down, Degraded when any is down, Unknown when any is stale or missing, otherwise "All listed checks are up". `status.js:7,265-289,329-336,372-388`. [implemented]
- FR-STAT-06: The page links the full Gatus dashboard at gatus.starhold.fyi and the fleet nav (Store, Docs, Status, Products). `apps/status/index.html:43-46,82,89`. [implemented]

### Hangar (FR-HANG)
- FR-HANG-01: `apps/hangar` is the retired starhold.app launcher (static HTML, `_s/hangar.js` reads `/_status` on its origin and shows Up only for a fresh passing result). Not deployed; the README says not to edit it; `/hangar` on the storefront 301s to `/products`. `apps/hangar/README.md`, `apps/hangar/_s/hangar.js:1-13`, `redirects.ts:35`. [flag-off] (retired)

## 7. Interfaces

### HTTP routes (storefront)

| Route | Method | Input | Output |
|---|---|---|---|
| `/` | GET | `?hero=<id>` | HTML home |
| `/for/<audience>` | GET | id in `home`, `small-business`, `teams`; `?hero=` | HTML or 404 |
| `/pricing`, `/products` | GET | `?hero=` | HTML |
| `/changelog` | GET | `?hero=` | HTML |
| `/changelog/rss.xml` | GET | none | RSS 2.0 |
| `/sitemap.xml` | GET | none | sitemap XML (1 hour cache) |
| `/contact` | GET | `?intent=invite&product=<id>` | HTML; invite intent redirects 307 while launched |
| `/invite` | GET | `?service=<id>` | 307 to `/#services` while launched |
| `/dysonsphere`, `/shush`, `/account` | GET | none | HTML |
| `/peridot`, `/peridot/privacy`, `/peridot/terms`, `/peridot/delete` | GET | none | HTML |
| `/legal/terms`, `/legal/privacy`, `/legal/refunds` | GET | none | HTML |
| `/legal/<name>.txt` | GET | none | plain text, noindex |
| `/api/intake` | POST | JSON `{kind: "contact", name?, email, message, product?, website?}` | `{ok:true}`; 400 bad body, kind, email or length; 429; 503 |
| `/api/dysonsphere` and `/api/qnix` | POST | JSON `{email, website?}` | `{ok:true}`; 400, 429, 503 |
| `/products.json`, `/robots.txt`, `/.well-known/security.txt` | GET | none | static |
| paths in `REMOVED_PATHS` and `MOVED_PATHS` | any | none | 301 |

Error responses from the endpoints use SvelteKit `error(status, message)`; the form reads `body.message`.

### CLI (storefront package.json)
`dev`, `build`, `preview`, `prepare` (`svelte-kit sync`, runs on install), `check`, `check:watch`, `test` (vitest run), `test:e2e` (playwright), `stats`, `contact:purge`, `contact:export`, `contact:close`.

### CLI (docs)
`dev`, `start` (same as dev), `build`, `preview`, `astro`, `test:fleet` (`node --test tests/fleet-docs.test.mjs`).

### File formats
- `static/products.json`: `{products:[{id,name,tagline,status,url,pricing_url,pricing:{model},order,label?,card_label?,card_sub?,badge?,discord_widget_id?}]}`. Described as consumed by Discord bot embeds (products.ts:1). Consumer UNVERIFIED.
- Export bundle: age-armored JSON `{format:1, exported_at, messages[], qnix_interest[]}`; each row's `ciphertext` is base64 of an age message. `contact-export.ts:11-16`.
- `hero-pool.json`, `error-copy.json`, per-code `manifest.json`: copies of files from a `brand/` directory that is not in this repo (`heroes.ts:1-5`, `errors.ts:1-7`).

No bot commands, events or webhooks are received by this repo. It sends one outbound webhook (Discord, notice only).

## 8. Data model and storage

SQLite at `CONTACT_DB_PATH` or default `data/contact.sqlite` (relative to the process working directory), WAL mode, created on first use. `contact-store.ts:17-44`.

| Table | Columns |
|---|---|
| `messages` | `id` PK, `created_at` ISO text, `product` text, `kind` text, `ciphertext` BLOB (age), `status` `open`/`closed`, `closed_at`, `close_reason` |
| `qnix_interest` | `id` PK, `created_at`, `ciphertext` BLOB |

Retention (`retention.ts`): closed messages 90 days after close; any message 12 months after creation; interest rows 24 months. The "one notice email deletes it sooner" step has no code (`retention.ts:4`). Backups of the file: UNVERIFIED (not in repo). One handle per path is cached for the process life. Rate-limit data: in memory, 10 minutes. Browser: one `localStorage` key `starhold-product-view`. No other storage, no cookies.

## 9. Configuration

Storefront env (names only), declared in `src/env.ts`:
- `CONTACT_AGE_RECIPIENT` (empty: contact endpoints return 503)
- `CONTACT_DB_PATH` (empty: `data/contact.sqlite`)
- `DISCORD_WEBHOOK_INTAKE` (empty: no Discord notice)

Read directly by scripts and the adapter: `CONTACT_DB_PATH`, `CONTACT_AGE_RECIPIENT`; `PORT`, `ORIGIN` (adapter-node, set by the Playwright config); `NODE_ENV=production` (Dockerfile); `E2E_PORT` (default 4173), `CI` (Playwright).

Code constants that act as flags: `LAUNCHED` (launch.ts), `YEARLY_PLANS` (yearly.ts), `STARBOT_AVAILABLE` (starbot.ts), `PERIDOT_DOWNLOAD_ENABLED` (page-content.ts), `DISCORD_INVITE` (site-links.ts), body class `has-starchart` (app.html comment, off).

Docs: none; site URL is in `astro.config.mjs`.

## 10. External dependencies and integrations

Storefront runtime: `better-sqlite3 ^13.0.3`, `age-encryption ^0.3.1`, `tsx ^4.23.15`. Dev: `@sveltejs/kit ^3.1.1`, `@sveltejs/adapter-node ^6.0.1`, `@sveltejs/vite-plugin-svelte ^7.0.0`, `svelte ^5.57.3`, `vite ^8.3.6`, `vitest ^4.1.8`, `@playwright/test ^1.60.0`, `typescript ^6.0.2`, `svelte-check ^4.7.5`. Base image `node:22-alpine`.

Docs: `astro ^7.1.3`, `@astrojs/starlight ^0.41.3`, `sharp ^0.35.5`; overrides for `esbuild` and `postcss-selector-parser`.

Outbound links and services (no server call except Discord): Discord webhook, Starhold Account at `starship.starhold.app`, product hosts `*.starhold.app`, Patreon (`patreon.com/cw/Quadstronaut`), Discord invite, the outage reader on `starholdsoftware.github.io`, Polar (named in text only). Renovate watches dependencies.

## 11. Security and privacy

- Contact data: age encryption before storage; the server holds only the public recipient; the private key is held elsewhere (contact-store.ts:1-9). Fail closed without a recipient.
- Discord boundary: `noticeText` takes no personal argument by design. A storage failure logs only the error name; a Discord failure logs the error message, which is only the webhook's HTTP status.
- Abuse control: honeypot field `website`, in-memory IP limiter (5 per 10 min). Client address comes from `getClientAddress()`; behind a proxy this depends on adapter-node proxy header settings, which are not configured here. UNVERIFIED.
- Authentication and authorization: none in this repo. Operator scripts rely on shell access to the host and the DB file.
- Secrets: env names only. Root `.gitignore` ignores `.env` and `*.env` (keeps `*.env.example`); `apps/storefront/.gitignore` and `.dockerignore` exclude `.env` and `.env.*`; `apps/storefront/.gitignore` also ignores `/data` (the SQLite inbox). Public key `age1...` is not secret.
- Cookies: none set by the storefront or docs; a test pins one host and no cookies.
- No analytics or third-party scripts on the storefront; acceptance A6 and A1.10 enforce it.
- Legal text gate: legal pages have a `.txt` twin hashed by Starship. `legal.test.ts:76` pins hashes that must be updated with Starship on any text change.
- Policy text (privacy.launched.svelte, dated 2026-12-01) describes more than this repo does: Nostr sign-in, a Discord support bot, Starbot, Echo, Lunascribe and Blackhole. Accuracy against those systems is UNVERIFIED here.
- Public-repo hygiene: the changelog test (`apps/storefront/src/lib/content/changelog.test.ts:49-52`) blocks ticket keys, internal host names, private addresses, and security-fix detail. Ticket keys are not stripped from code comments (e.g. `apps/storefront/src/lib/legal/index.ts:1`).
- `security.txt` contact is `security@starhold.dev`; expiry 2027-11-20 and a test guards renewal.

## 12. Non-functional requirements

- NFR-01: Home page weighs under 600 KB and loads only the three self-hosted font files. e2e `a5-presence.spec.ts:98`.
- NFR-02: First paint makes no third-party request and stays inside a request budget. e2e `redesign.spec.ts:352`; per-component CSS under 4096 bytes is inlined (`vite.config.ts:13`).
- NFR-03: Home works with JavaScript disabled; reduced-motion runs no CSS animations. e2e `redesign.spec.ts:340`, `a5-presence.spec.ts:40`.
- NFR-04: Accessibility: one h1 and no skipped heading levels, 2 px focus ring, drawer closes on Escape, contrast meets the token contract. e2e `redesign.spec.ts:260-314`.
- NFR-05: No horizontal scroll at phone or desktop width. e2e `features.spec.ts:92`.
- NFR-06: Dark theme only (`color-scheme: dark`). `app.html:6`.
- NFR-07: Contact message size: 4000 characters; name 100; email 254 (interest form).
- NFR-08: Availability: single container, single process, in-memory limiter (rate-limit.ts:1-2); no stated uptime target. The site's own text says no uptime guarantee.
- NFR-09: Platform: the committed Playwright screenshot baselines are `win32` only, so the visual test cannot pass on Linux CI without new baselines.
- NFR-10: Public-mirror constraint: no internal names, addresses or ticket keys in changelog text.

## 13. Build, test, deploy, operate

Storefront (from `apps/storefront`):
- Install: `npm ci`
- Dev: `npm run dev`
- Type check: `npm run check`
- Unit and acceptance tests: `npm test` (`vitest run`, `src/**/*.test.ts`)
- Browser tests: `npm run test:e2e` (builds with `npm run build`, serves `node build` on `E2E_PORT`, default 4173)
- Build: `npm run build` (adapter-node output in `build/`)
- Container: `docker build` with `Dockerfile`; runtime `node build`, port 3000, includes `scripts/` and `src/lib/server/` so `npm run contact:*` can run via tsx.

Docs (from `apps/docs`): `npm ci`, `npm run build`, `npm run test:fleet` (needs `dist/`).

Stats: `npm run stats` after adding or removing tests (A3.7 fails on stale counts).

There is no CI workflow in this repo (no `.github/`), no systemd unit or timer, no cron file, no migration files (the two tables are created inline with `CREATE TABLE IF NOT EXISTS`, `contact-store.ts:19-35`), and no bot commands. Renovate (`renovate.json`) is the only automation config. Deploy path, host, reverse proxy, container supervisor, service account, purge schedule and backups: UNVERIFIED (deploy files are in the private source). Code comments name `deploy/DEPLOY.md`, `deploy/Caddyfile.vps`, `deploy/launch-overlay.mjs`, `deploy/starbot-switch.mjs` and `brand/check-drift.mjs`.

The one command that proves a release: none defined. Nearest candidate: `cd apps/storefront && npm run check && npm test && npm run test:e2e`. In this mirror some tests cannot load their inputs (section 15).

## 14. Release bar

None defined. No `CLAUDE.md`, `AGENTS.md` or `CIRCLE.md` exists in this repo.

## 15. Known gaps, drift and debt

Mirror is incomplete for its own tests:
- `availability.test.ts:7` and `labels.test.ts:6` import `docs/shared/*.json`; `launch.test.ts:10` imports `deploy/launch-overlay.mjs`; `apps/docs/tests/fleet-docs.test.mjs:10` imports the same overlay and line 164 reads `docs/shared/availability.json`. None of `docs/shared/`, `deploy/`, `brand/` exist here, so those tests cannot run from a clean checkout of this repo. Not run by this spec; derived from file listing.
- Code comments direct operators to `deploy/DEPLOY.md` and `brand/check-drift.mjs`; neither is here.

Code vs claims:
- `apps/storefront/README.md` is the unmodified `sv create` template; it says nothing true about the app.
- Root README says "four tools ... lists them" and "services 4 open"; the code lists eight products (adds Echo, Shush, Starbot, DysonSphere) and `products.json` lists two.
- Root README calls the repo "the source of the public Starhold websites"; it also describes `apps/status` as "page shell" and `apps/hangar` as retired, consistent with code.
- `products.json` holds only Shushgame and DysonSphere; the four products are absent. `parseCatalog` (and the `Product` type) is imported by no app code.
- `copy.ts` header says voice is "I" (line 5) but the home comment says 'Voice is "we"' (line 69); copy keeps "we" in privacy lines.
- `src/lib/launch.ts` comment says static apps get launch text via `deploy/launch-overlay/*.json`; the docs here already contain launch wording in places, and the docs build-log's latest entry is 2026-11-14 while the changelog runs to 2026-12-04.
- `redirects.ts` comment mentions QNix; `labels.ts` still defines a `custom-bots` and `hangar-hosting` label for retired products.
- `contact-store.ts` mentions "quad42 console" and `qnix_interest`/"QNix" naming survives in table and function names after the rename to DysonSphere.
- `retention.ts:4` says a notice email deletes DysonSphere rows sooner; no code sends or deletes on that path. The form notice promises it.
- (Resolved) the 2026-12-02 changelog entry that made `changelog.test.ts` ("not in the future") fail on earlier-UTC machines is now in the past; the top entry is 2026-12-04 and the file header says "Never a future date".
- The `/peridot/feedback` link has no route here (FR-PERI-04).
- (Corrected) `static/errors/429/` has no `opus.svg`, but its manifest lists only raster entries, so nothing is missing.
- `/invite` page, `InviteForm`, invite branch of `/api/intake` and `contact.products` invite choices remain while launched (flag-off paths, kept on purpose per comments).
- (Corrected) `apps/storefront/static/heroes/dev/` holds `manifest.json`, `opus.svg` and the chatgpt (800, 1600) and gemini (800, 1376) AVIF and WebP files that `hero-pool.json` names, so the storefront hero pool is complete in this repo.
- Privacy policy names Lunascribe and Blackhole as products with their own privacy notice; they appear nowhere else in this repo except the legal tests (`p3-legal.test.ts:106`).
- `apps/status/index.html:91` links `https://starhold.dev/operator`, which the storefront 301s to `/` (`/operator` is in `REMOVED_PATHS`), and its byline (line 91) and brand line (line 228) say "Starhold Software", the name the docs tests ban.
- `labels.ts` comments say the vocabulary has four labels once launched; `LAUNCHED_LABELS` holds five.
- Playwright screenshot baselines exist for `win32` only.
- No CI, no lint config, no scheduled purge in the repo.

Open Jira tickets (project STAR, statusCategory not Done). Relevance to this repo judged from the summary only; STAR is a multi-repo space.
- STAR-319: Spec-first pivot: SPECIFICATION.md in the root of every Starhold and Quadstronix repo
- STAR-306: Repository policy: a private working repo and a public release repo for every project, under Starhold (this repo is the public mirror)
- STAR-313: Yearly prices on each product's own plan page (Umbermark, Zenithmark, Solatype, Heliostat) (storefront pricing already shows yearly)
- STAR-294: Starhold Suite: one bundle plan covering all the tools ($49, every middle plan)
- STAR-272: Patreon rework: new tier ladder ($1/$3/$5/$10/$25/$50), names, art and copy (README and footer name the tiers)
- STAR-303: Audit every public contact address and every account login: no address is both
- STAR-312: starhold.dev: fix its own failing domain checks (CAA, MTA-STS, TLS reporting) so the Zenithmark sample grades A (DNS, not code)
- STAR-315: Fleet audit and backlog push, 2026-11-23 (multi-agent run)
- STAR-305: Security audit of both servers, 2026-11-20: findings and fixes (cited in `rate-limit.ts:4`)

## 16. Open questions for the operator

Only policy choices the code cannot settle remain. Facts that are not in this repo (where the storefront runs, what schedules `contact:purge`, backups, which app serves `/peridot/feedback`) are marked UNVERIFIED in the sections above; they are not policy.

1. **DysonSphere interest rows: build the "one notice email, then delete" step, or reword?** `retention.ts:3-4` and the form notice promise a sooner deletion that no code performs; today rows live 24 months.
   - A: build the delete-on-request path (an operator script like `contact:close`).
   - B: reword the form notice and the comment to "deleted after 24 months, or write to ask".
   - Recommendation: B for the release, A only if people ask. The wording is a public promise (privacy and legal), so only the owner can pick what to promise; the code can do either.
2. **Release bar for this public mirror.** No steering file exists here, and tests that import `docs/shared/*`, `deploy/*` and `brand/*` cannot run from this repo alone.
   - A: the release bar lives in the private source repo only; this spec stays descriptive.
   - B: mirror the bar's one proving command into this repo's README.
   - C: also mirror the missing inputs so the tests run from a clean checkout.
   - Recommendation: A. What the public repo exposes is a release-policy choice (STAR-306), not something the code states.
3. **Lunascribe and Blackhole in the privacy text.** `privacy.launched.svelte` names them as products with their own privacy notice; nothing else here describes them.
   - A: keep both (they are real or soon to be).
   - B: drop the ones that are not live products and re-approve the legal hash with Starship.
   - C: keep, and mark any not yet live as in development.
   - Recommendation: B for any not live today. Public naming and legal text are the owner's call; the code only shows the names are listed.
4. **`products.json` and `parseCatalog`.** The file lists only Shushgame and DysonSphere and no app code reads it; the consumer is unknown.
   - A: list all current products.
   - B: keep two (only what the Discord embeds need).
   - C: delete the file and parser.
   - Recommendation: B until the Discord consumer is confirmed; whether the public catalog should list the four paid products is a product-scope choice.
