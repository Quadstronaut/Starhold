<div align="center">

<img src="apps/hangar/mark/mark-128.png" alt="Starhold mark" width="96" height="96">

# Starhold

**Privacy-first services, hosted and run for you.**

Tools for builders, sysadmins and teams. Each one says what it does, what it costs, and whether you can use it today.

[![Last commit](https://img.shields.io/github/last-commit/Quadstronaut/Starhold?style=flat-square&logo=git&logoColor=white)](https://github.com/Quadstronaut/Starhold/commits/master)
[![Repo size](https://img.shields.io/github/repo-size/Quadstronaut/Starhold?style=flat-square&logo=github)](https://github.com/Quadstronaut/Starhold)
[![Top language](https://img.shields.io/github/languages/top/Quadstronaut/Starhold?style=flat-square)](https://github.com/Quadstronaut/Starhold)
[![SvelteKit](https://img.shields.io/badge/SvelteKit-storefront-FF3E00?style=flat-square&logo=svelte&logoColor=white)](https://svelte.dev)
[![Astro Starlight](https://img.shields.io/badge/Astro_Starlight-docs-BC52EE?style=flat-square&logo=astro&logoColor=white)](https://starlight.astro.build)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Payments: Polar](https://img.shields.io/badge/payments-Polar-0062FF?style=flat-square)](https://polar.sh)

[![Services](https://img.shields.io/badge/services-open-1F6FEB?style=for-the-badge)](#services)
[![Account](https://img.shields.io/badge/account-one_sign--in-6E40C9?style=for-the-badge)](#account)
[![Billing](https://img.shields.io/badge/billing-cancel_any_time-22863A?style=for-the-badge)](#billing)
[![Privacy](https://img.shields.io/badge/privacy-no_trackers-0D1117?style=for-the-badge)](#privacy)
[![Repo](https://img.shields.io/badge/repo-what_is_here-D29922?style=for-the-badge)](#repo)
[![Contact](https://img.shields.io/badge/contact-hello%40starhold.dev-BC52EE?style=for-the-badge)](#contact)

**[starhold.dev](https://starhold.dev)** · **[Docs](https://starhold.fyi)** · **[Products](https://starhold.dev/products)** · **[Fleet status](https://status.starhold.fyi)**

</div>

---

> [!NOTE]
> **Open since 2026-11-14.** Sign-in and paid checkout are open on Solatype, Heliostat, Umbermark, Zenithmark and Starbot. Free tiers cost nothing.

<a id="glance"></a>

## 🗺️ At a glance

| | Service | What it is | Free | Paid |
|---|---|---|---|---|
| 🖼️ | [**Solatype**](https://render.starhold.app) | An API that turns a page or HTML into an OG image, a PDF or a screenshot | 50 renders a month, watermarked | $5, $19 or $49 a month |
| 📟 | [**Heliostat**](https://status.starhold.app) | Status pages for MSPs: public, password-protected or white-label | 1 public page | $5 or $19 a month |
| 🛡️ | [**Umbermark**](https://serverscanner.starhold.app) | A scored hardening report for a Linux server, with a link you can share | Scans | $5 report; $5, $19 or $49 a month |
| ✉️ | [**Zenithmark**](https://domainscanner.starhold.app) | A mail and DNS scorecard for a domain, with daily monitoring as a paid plan | Scorecard | $5 or $19 a month |

Prices are in US dollars, per month unless stated. Every paid plan except Starbot's is also sold yearly at 10 times the monthly price. The pricing page of each service is the authority, and [starhold.dev/pricing](https://starhold.dev/pricing) lists these prices on one page. The tables below were last checked against them on 2026-11-20.

The **Starhold Suite** is one plan at $49 a month. It includes the middle plan of every tool. You buy it from your [Starship account](https://starship.starhold.app/account/subscriptions); single plans stay available.

```mermaid
flowchart LR
    You(["You"]) --> Store["starhold.dev<br/>pick a service"]
    Store --> Product["Solatype, Heliostat,<br/>Umbermark or Zenithmark"]
    Product -->|Sign in| Account["Starship<br/>Google or a Nostr key"]
    Account -->|Paid plan| Polar["Polar<br/>merchant of record"]
    Account -->|Any time| Data["Export your data<br/>or delete your account"]
    Polar -->|Cancel any time| Refund["Run out the period<br/>or a prorated refund"]
```

<a id="services"></a>

## 🛰️ The services

<a id="render"></a>

### 🖼️ Solatype

Formerly Render (renamed 2026-11-14; same address, API paths and keys). An API for OG images, PDFs and screenshots. Send a `POST` with an API key from your dashboard; the file comes back as the response body. Renders stop at your allowance: no overage bill and no automatic upgrade.

| Plan | Price | Renders a month | Renders a minute | Watermark |
|---|---|---|---|---|
| Free | $0 | 50 | 10 | Yes |
| Hobby | $5 a month | 1,000 | 20 | No |
| Pro | $19 a month | 10,000 | 60 | No |
| Scale | $49 a month | 50,000 | 120 | No |

[Site](https://render.starhold.app) · [Pricing](https://render.starhold.app/pricing) · [API docs](https://render.starhold.app/docs)

<a id="status"></a>

### 📟 Heliostat

Formerly Status (renamed 2026-11-14; same address, pages and keys). Status pages with components, incidents, scheduled maintenance and monitors, plus RSS, Atom, a JSON endpoint and a badge on every plan. Visitors can subscribe by email.

| Plan | Price | Pages | Who can view | Monitors | Email subscribers per page | Emails a month |
|---|---|---|---|---|---|---|
| Free | $0 | 1 | Public | 5 | 50 | 100 |
| Private | $5 a month | 1 | Public, password or named viewers | 20 | 1,000 | 5,000 |
| MSP | $19 a month | 5 | Public, password or named viewers | 50 | 1,000 | 15,000 |

The free plan includes 10,000 page views in 7 days for each page. That is a soft limit: nothing is blocked or changed above it, and the page's owner sees a usage meter in the dashboard.

[Site](https://status.starhold.app) · [Pricing](https://status.starhold.app/pricing) · [Docs](https://status.starhold.app/docs)

<a id="umbermark"></a>

### 🛡️ Umbermark

Scan a Linux server, get a score and a report that explains each finding. A free scan needs no account.

| Plan | Price | What you get |
|---|---|---|
| Free scan | $0 | Anonymous scan, HTML report, shareable link for 30 days |
| Report | $5 one-off | One report kept 3 months, PDF download, every fix step |
| Solo | $5 a month | Up to 7 saved servers, re-scans weekly at most |
| Pro | $19 a month | Up to 15 saved servers, re-scans daily at most |
| Agency | $49 a month | Up to 50 saved servers, re-scans daily at most |
| Enterprise | By email | More than 50 servers: write to hello@starhold.dev |

[Site](https://serverscanner.starhold.app) · [Pricing](https://serverscanner.starhold.app/pricing)

<a id="zenithmark"></a>

### ✉️ Zenithmark

Enter a domain and get a report on SPF, DKIM, DMARC, MX, MTA-STS, TLS, DNSSEC, CAA and BIMI. The scorecard is free and needs no account. A paid plan re-checks your domain every day, emails you when something changes, and collects your DMARC aggregate reports.

| Plan | Price | Monitored domains |
|---|---|---|
| Scorecard | $0 | No account needed |
| Monitor | $5 a month | 1 |
| Monitor 5 | $19 a month | 5 |

[Site](https://domainscanner.starhold.app) · [Plans](https://domainscanner.starhold.app/plans)

<details>
<summary><b>Also on the shelf</b></summary>

| | State |
|---|---|
| [**Shush**](https://shushgame.com) | The quiet game on Discord: a new word is banned each day. Open, free, nothing to buy. |
| [**Starbot**](https://dash.starhold.app) | One bot, run by Starhold. Add it to your Discord server in one click. Open, paid plans. |
| [**Echo**](https://echo.starhold.app) | What the internet sees when you connect: your address, headers and TLS details. Open, free, no account. |
| [**DysonSphere**](https://starhold.dev/dysonsphere) | Personal hosting. In development; interest form only. |

Starbot is free to add; Plus is $5 and Pro $19 a month, two servers each.

</details>

<a id="account"></a>

## 🔑 Starship

One sign-in for every service, at [starship.starhold.app](https://starship.starhold.app).

- **Google or a Nostr key, no separate password.** By default Starhold asks Google for an identifier and nothing else: no email, no name, no picture. Sharing your email address is optional.
- **Export.** Download what Starhold holds on you.
- **Delete.** Delete your account yourself. You choose now or at the end of the paid period, and every delete asks you to confirm first.

<a id="billing"></a>

## 💳 Billing

- Paid plans are sold through [Polar](https://polar.sh), the merchant of record. Polar handles the payment and the sales tax, and uses Stripe to process cards. Starhold never sees card numbers.
- **Cancel any time.** Run out the period you paid for, or take a prorated refund now, less the payment processing cost. For a refund of a Starbot plan bought on its dashboard, write to [hello@starhold.dev](mailto:hello@starhold.dev); a Discord purchase follows Discord’s rules. There are no cancellation fees.
- **The $5 Umbermark report** is refunded in full if it fails or is not what we described and you ask within 14 days.
- On Solatype and Heliostat, hitting a limit stops the action: nothing upgrades without your click, and nothing is billed beyond your plan.
- Local consumer rights still apply. The full text: [refund policy](https://starhold.dev/legal/refunds) and [terms](https://starhold.dev/legal/terms).

<a id="privacy"></a>

## 🔒 Privacy

- **No third-party trackers.** No cookie banner on the Starhold sites, because they set no cookies.
- **We never sell data.**
- **We keep only what each service needs.** Most of it is deleted after a stated period; help-desk tickets are deleted when you ask.
- **Export and delete are self-serve** in your Starship account.

The [privacy policy](https://starhold.dev/legal/privacy) has the details, and each product has its own notice for what it adds.

> [!IMPORTANT]
> **Not built yet, and I say so:** notification controls you can switch off, and offline tiers that run on your own machine.

<a id="status-docs"></a>

## 📡 Status, docs and community

| | |
|---|---|
| 📡 **Fleet status** | [status.starhold.fyi](https://status.starhold.fyi): whether each service is up right now |
| 📚 **Docs** | [starhold.fyi](https://starhold.fyi): what each service does, how to get in, and a dated build log |
| 🚀 **Products** | [starhold.dev/products](https://starhold.dev/products): what each product is and whether you can use it today |
| 💬 **Discord** | [discord.gg/Ug8CM86Bxv](https://discord.gg/Ug8CM86Bxv): a place to hang out and ask questions |

<a id="backing"></a>

### ☕ Backing the work

[Patreon](https://www.patreon.com/cw/Quadstronaut) is support for the work. It is **not a purchase**: it buys no product access, no discounts and no special support, and it is not tax-deductible. The only thank-you is a role in the Starhold Discord named after your tier.

| Ping | Pulse | Beacon | Relay | Array | Observatory |
|---|---|---|---|---|---|
| $1 | $3 | $5 | $10 | $25 | $50 |

<sub>Per month.</sub>

<a id="repo"></a>

## 📦 What is in this repo

The source of the public Starhold websites. The products live in their own repositories and are not here.

| Path | Site | Built with | What it is |
|---|---|---|---|
| [`apps/storefront`](apps/storefront) | [starhold.dev](https://starhold.dev) | SvelteKit, TypeScript | The storefront: the home page with two product views (by audience, everything), pages for Home, Small business and Teams, pricing, the Products page, contact form, terms, privacy and refund pages |
| [`apps/docs`](apps/docs) | [starhold.fyi](https://starhold.fyi) | Astro Starlight | The docs and the build log |
| [`apps/hangar`](apps/hangar) | Retired | Static HTML and CSS | The old launcher page. Its content now lives at [starhold.dev/products](https://starhold.dev/products) |
| [`apps/status`](apps/status) | Retired | Static HTML and CSS | The old fleet status page. [status.starhold.fyi](https://status.starhold.fyi) now runs on Heliostat |

```sh
# storefront
cd apps/storefront && npm ci && npm run dev

# docs
cd apps/docs && npm ci && npm run dev
```

> [!NOTE]
> This repository is generated. A bot copies `apps/` and this README here from a private source repository on every change, so a pull request opened here would be overwritten by the next sync. To report a problem, write to hello@starhold.dev.

<a id="license"></a>

## 📜 License

The code here is published so you can read it. It is not open source. All rights reserved, Copper Jerky LLC.

<a id="contact"></a>

## ✉️ Contact

**[hello@starhold.dev](mailto:hello@starhold.dev)** or the [contact form](https://starhold.dev/contact). Starhold is one person in Arizona; whoever answers your message also runs the servers.

---

<div align="center">

<sub>Starhold · <a href="https://starhold.dev">starhold.dev</a> · <a href="https://starhold.fyi">starhold.fyi</a> · <a href="https://starhold.dev/products">products</a> · <a href="https://status.starhold.fyi">status</a></sub>

</div>
