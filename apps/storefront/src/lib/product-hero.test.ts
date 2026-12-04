// Hero art on the Peridot, DysonSphere and Shush pages: the same pattern as the home hero.
// The server picks one entry of the product's pool per load; the page renders it, carries the
// whole pool in data-hero-pool, and every file it names is in static/ (so the server serves it).
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from 'svelte/server';
import PeridotPage from '../routes/peridot/+page.svelte';
import DysonspherePage from '../routes/dysonsphere/+page.svelte';
import ShushPage from '../routes/shush/+page.svelte';
import { load as loadPeridot } from '../routes/peridot/+page.server';
import { load as loadDyson } from '../routes/dysonsphere/+page.server';
import { load as loadShush } from '../routes/shush/+page.server';
import { HERO_POOLS, type HeroPoolName } from './heroes';

const pages = {
	peridot: { Page: PeridotPage, load: loadPeridot },
	dysonsphere: { Page: DysonspherePage, load: loadDyson },
	shush: { Page: ShushPage, load: loadShush }
} as const;

const urlsIn = (html: string) => [...html.matchAll(/(?:src|srcset)="([^"]*)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(' ')[0])).filter((u) => u.startsWith('/heroes/'));

describe.each(Object.keys(pages) as (keyof typeof pages)[])('%s hero pool', (slug) => {
	const pool = HERO_POOLS[slug as HeroPoolName];
	const { Page, load } = pages[slug];

	it('has three entries, the manifest in static/ matches, and the server picks one of them', () => {
		expect(pool.length).toBe(3);
		const manifest = JSON.parse(readFileSync(join('static', 'heroes', slug, 'manifest.json'), 'utf8'));
		expect(manifest.entries.map((e: { id: string }) => e.id)).toEqual(pool.map((e) => e.id));
		const ids = new Set<string>();
		for (let i = 0; i < 200; i++) ids.add((load({ url: new URL(`https://x.test/${slug}`) } as never) as { hero: string }).hero);
		expect([...ids].every((id) => pool.some((e) => e.id === id))).toBe(true);
		expect((load({ url: new URL(`https://x.test/${slug}?hero=${pool[1].id}`) } as never) as { hero: string }).hero).toBe(pool[1].id);
	});

	for (const entry of pool) {
		it(`renders the "${entry.id}" entry with the whole pool in data-hero-pool, and every file it names exists`, () => {
			const { body } = render(Page, { props: { data: { hero: entry.id } } });
			expect(body).toContain('data-hero-pool=');
			expect(body).toContain(`data-hero-base="/heroes/${slug}/"`);
			expect(body).toContain(`data-hero-pick="${entry.id}"`);
			expect(body).not.toContain('<script'); // no inline script; the server picked the entry
			const m = body.match(/data-hero-pool="([^"]*)"/)!;
			expect(JSON.parse(m[1].replace(/&quot;/g, '"')).map((e: { id: string }) => e.id)).toEqual(pool.map((e) => e.id));
			if (entry.kind === 'svg') {
				expect(body).toMatch(/<svg[^>]*preserveAspectRatio="xMidYMid slice"/);
				expect(body).not.toContain('<!--\n  '); // authoring comments are dropped
			} else {
				expect(body).toContain('<picture');
				const files = urlsIn(body);
				expect(files.length).toBeGreaterThan(0);
				for (const f of files) expect(existsSync(join('static', f)), f).toBe(true);
			}
			// the page's own words stay: the h1 is still there
			expect(body).toContain('<h1');
		});
	}
});
