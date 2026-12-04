// Share images: every route carries the Open Graph and Twitter card tags, each card it names is a
// 1200x630 PNG served from static/og/, and og:title/og:description repeat the page's own head.
// e2e/share.spec.ts checks the same on the built server, route by route, image response included.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { SHARE_CARDS, SHARE_HEIGHT, SHARE_WIDTH, shareCard, shareMeta, withShareText, type ShareCard } from './share';
import { home } from './content/copy';
import { PAGE_ROUTES } from './sitemap';
import { AUDIENCES } from './content/catalog';
import { read } from '../acceptance/_helpers';

const staticFile = (p: string) => new URL(`../../static${p}`, import.meta.url);

/** Width and height from a PNG's IHDR chunk. */
function pngSize(buf: Buffer): [number, number] {
	expect(buf.subarray(1, 4).toString('latin1')).toBe('PNG');
	return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

const REQUIRED = ['og:type', 'og:site_name', 'og:url', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt', 'twitter:card', 'twitter:image'];

describe('share cards', () => {
	it('each product page and its sub-pages get the product card; every other path gets the site card', () => {
		const want: Record<string, ShareCard> = {
			'/': 'dev',
			'/products': 'dev',
			'/pricing': 'dev',
			'/legal/privacy': 'dev',
			'/peridot': 'peridot',
			'/peridot/privacy': 'peridot',
			'/peridot/delete': 'peridot',
			'/dysonsphere': 'dysonsphere',
			'/shush': 'shush',
			'/shushy': 'dev',
			'/peridotx': 'dev'
		};
		for (const [path, card] of Object.entries(want)) expect(shareCard(path), path).toBe(card);
	});

	it('every card is a 1200x630 PNG under static/og/ with alt text', () => {
		for (const [card, alt] of Object.entries(SHARE_CARDS)) {
			const f = staticFile(`/og/${card}.png`);
			expect(existsSync(f), `static/og/${card}.png`).toBe(true);
			expect(pngSize(readFileSync(f)), card).toEqual([SHARE_WIDTH, SHARE_HEIGHT]);
			expect(alt.length, card).toBeGreaterThan(10);
		}
	});

	it.each(PAGE_ROUTES.map((r) => r.replace('[audience]', AUDIENCES[0].id)))('%s: the full tag set, absolute https on starhold.dev', (path) => {
		const tags = shareMeta(path);
		const get = (k: string) => tags.find((t) => (t.property ?? t.name) === k)?.content;
		for (const k of REQUIRED) expect(get(k), `${path} ${k}`).toBeTruthy();
		expect(get('og:url')).toBe(`https://starhold.dev${path}`);
		expect(get('og:image')).toBe(`https://starhold.dev/og/${shareCard(path)}.png`);
		expect(get('twitter:image')).toBe(get('og:image'));
		expect(get('og:image:width')).toBe('1200');
		expect(get('og:image:height')).toBe('630');
		expect(get('twitter:card')).toBe('summary_large_image');
		expect(existsSync(staticFile(new URL(get('og:image')!).pathname))).toBe(true);
	});

	it('every page sets a <title> and a meta description, so og:title and og:description are its own', () => {
		for (const r of PAGE_ROUTES) {
			const f = `src/routes${r === '/' ? '' : r}/+page.svelte`;
			const src = read(f);
			expect(src, f).toMatch(/<meta name="description" content=/);
			// The legal pages take their <title> from the hash-pinned documents they render.
			if (!r.startsWith('/legal/')) expect(src, f).toMatch(/<title>/);
		}
	});

	it('the root layout writes the card tags for every route, and the server hook adds the page text', () => {
		const layout = read('src/routes/+layout.svelte');
		expect(layout).toContain('shareMeta(page.url.pathname)');
		expect(read('src/hooks.server.ts')).toContain('withShareText(html)');
	});
});

describe('withShareText', () => {
	const head = (inner: string) => `<html><head>${inner}</head><body><title>not this</title></body></html>`;

	it("copies the page's <title> and description into og:title and og:description", () => {
		const out = withShareText(head('<title>Peridot</title><meta name="description" content="A &quot;private&quot; tracker &amp; more"/>'));
		expect(out).toContain('<meta property="og:title" content="Peridot" />');
		expect(out).toContain('<meta property="og:description" content="A &quot;private&quot; tracker &amp; more" />');
		expect(out.indexOf('og:title')).toBeLessThan(out.indexOf('</head>'));
	});

	it('escapes a title for an attribute and falls back to the home description', () => {
		const out = withShareText(head('<title>404 · "Lost" &amp; found · Starhold</title>'));
		expect(out).toContain('<meta property="og:title" content="404 · &quot;Lost&quot; &amp; found · Starhold" />');
		expect(out).toContain(`content="${home.description.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`);
	});

	it('leaves a page alone when it already has og:title, has no title, or the chunk has no head', () => {
		const tagged = head('<title>x</title><meta property="og:title" content="x" />');
		expect(withShareText(tagged)).toBe(tagged);
		expect(withShareText(head(''))).toBe(head(''));
		expect(withShareText('<p>body only</p>')).toBe('<p>body only</p>');
	});
});
