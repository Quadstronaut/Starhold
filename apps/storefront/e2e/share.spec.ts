import { test, expect } from '@playwright/test';

// Share images on the built server: every page in /sitemap.xml carries the full Open Graph / Twitter card
// tag set, og:title and og:description repeat its own <title> and description, and the card it
// names is served here as a PNG. One test for every page, so the count is the same in both
// launch states.
const REQUIRED = ['og:type', 'og:site_name', 'og:title', 'og:description', 'og:url', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt', 'twitter:card', 'twitter:image'];

test('every page has a share card and its image is served', async ({ request }) => {
	const sitemap = await (await request.get('/sitemap.xml')).text();
	const paths = [...sitemap.matchAll(/<loc>https:\/\/starhold\.dev([^<]*)<\/loc>/g)].map((m) => m[1] || '/');
	expect(paths.length).toBeGreaterThan(10);
	// A product page and its sub-pages show the product's card; everything else the site card.
	const card = (p: string) => ['peridot', 'dysonsphere', 'shush'].find((c) => p === `/${c}` || p.startsWith(`/${c}/`)) ?? 'dev';
	for (const path of paths) {
		const res = await request.get(path);
		expect(res.status(), path).toBe(200);
		const html = await res.text();
		const head = html.slice(0, html.indexOf('</head>'));
		const meta = (k: string) =>
			head.match(new RegExp(`<meta (?:property|name)="${k.replace(/[.:]/g, '\\$&')}" content="([^"]*)"`))?.[1];
		for (const k of REQUIRED) expect(meta(k), `${path} ${k}`).toBeTruthy();
		for (const k of REQUIRED) expect(head.split(`"${k}"`).length - 1, `${path} ${k} once`).toBe(1);
		expect(meta('og:title'), path).toBe(head.match(/<title>([\s\S]*?)<\/title>/)?.[1].replace(/"/g, '&quot;'));
		const desc = head.match(/<meta name="description" content="([^"]*)"/)?.[1];
		expect(meta('og:description'), path).toBe(desc);
		const image = meta('og:image')!;
		expect(image, path).toBe(`https://starhold.dev/og/${card(path)}.png`);
		expect(meta('twitter:image'), path).toBe(image);
		const img = await request.get(new URL(image).pathname);
		expect(img.status(), image).toBe(200);
		expect(img.headers()['content-type'], image).toBe('image/png');
	}
});
