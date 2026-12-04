// Share images: the Open Graph and Twitter card tags a link preview reads (Discord, Slack, Mastodon, X).
//
// The cards are 1200x630 PNGs drawn by brand/og/render-og.mjs and copied to static/og/ by
// `node brand/check-drift.mjs --write` (never by hand). Every route gets a card through the root layout:
// the site card (dev.png) by default, a product's own card on that product's page and its sub-pages.
// og:title and og:description are not written here: hooks.server.ts copies them from the page's own
// <title> and <meta name="description">, so the preview text can never drift from the page.
import { SITE_URL } from './content/changelog';
import { home } from './content/copy';

export const SHARE_SITE_NAME = 'Starhold';
export const SHARE_WIDTH = 1200;
export const SHARE_HEIGHT = 630;

/** Each card shipped under static/og/, with the alt text that says what the picture shows. */
export const SHARE_CARDS = {
	dev: 'Starhold: privacy-first services I host and operate.',
	peridot: 'Peridot by Starhold: a private period tracker for Android. Everything stays on your phone.',
	dysonsphere: 'DysonSphere by Starhold: personal hosting, built to be hard to break. In development.',
	shush: 'Shush by Starhold: the quiet game on Discord, where a new word is banned each day.'
} as const;
export type ShareCard = keyof typeof SHARE_CARDS;

/** Product pages that carry their own card: the page itself and everything under it. */
const PRODUCT_CARDS: ShareCard[] = ['peridot', 'dysonsphere', 'shush'];

/** The card for a path: the product's own card on its page and sub-pages, the site card everywhere else. */
export function shareCard(pathname: string): ShareCard {
	return PRODUCT_CARDS.find((p) => pathname === `/${p}` || pathname.startsWith(`/${p}/`)) ?? 'dev';
}

export type ShareMeta = { property?: string; name?: string; content: string };

/** Every card tag for a path, except og:title and og:description (see the header). Absolute https URLs. */
export function shareMeta(pathname: string): ShareMeta[] {
	const card = shareCard(pathname);
	const image = `${SITE_URL}/og/${card}.png`;
	return [
		{ property: 'og:type', content: 'website' },
		{ property: 'og:site_name', content: SHARE_SITE_NAME },
		{ property: 'og:url', content: `${SITE_URL}${pathname}` },
		{ property: 'og:image', content: image },
		{ property: 'og:image:width', content: String(SHARE_WIDTH) },
		{ property: 'og:image:height', content: String(SHARE_HEIGHT) },
		{ property: 'og:image:alt', content: SHARE_CARDS[card] },
		{ name: 'twitter:card', content: 'summary_large_image' },
		{ name: 'twitter:image', content: image },
		{ name: 'twitter:image:alt', content: SHARE_CARDS[card] }
	];
}

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const decode = (s: string) =>
	s.replace(/&(amp|lt|gt|quot|#39|apos);/g, (_, e: string) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'" })[e] ?? _);

/**
 * og:title and og:description, copied from the rendered <head>: the page's <title> and its
 * <meta name="description"> (the home page's description when a page has none, e.g. an error page).
 * Inserted just before </head>; a head that already has og:title, or has no </head>, is returned as is.
 */
export function withShareText(html: string): string {
	const end = html.indexOf('</head>');
	if (end < 0 || html.slice(0, end).includes('property="og:title"')) return html;
	const head = html.slice(0, end);
	const title = head.match(/<title>([\s\S]*?)<\/title>/)?.[1];
	if (title == null) return html;
	const desc = head.match(/<meta name="description" content="([^"]*)"/)?.[1];
	const tags =
		`<meta property="og:title" content="${attr(decode(title.trim()))}" />` +
		`<meta property="og:description" content="${desc ?? attr(home.description)}" />`;
	return html.slice(0, end) + tags + html.slice(end);
}
