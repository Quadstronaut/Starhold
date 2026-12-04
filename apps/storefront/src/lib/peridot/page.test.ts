// STAR-301: /peridot is a thank you, never an ask. One Patreon link, plain name, no asking words.
import { describe, it, expect } from 'vitest';
import { render } from 'svelte/server';
import Page from '../../routes/peridot/+page.svelte';
import PrivacyPage from '../../routes/peridot/privacy/+page.svelte';
import DeletePage from '../../routes/peridot/delete/+page.svelte';
import TermsPage from '../../routes/peridot/terms/+page.svelte';
import Footer from '../components/Footer.svelte';
import { exists, read } from '../../acceptance/_helpers';
import { PERIDOT_DEDICATION, PATREON_URL, PATREON_LINK_TEXT } from './page-content';

const { body, head } = render(Page, { props: { data: { hero: 'chatgpt' } } });
const text = body.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('STAR-301 /peridot', () => {
	it('renders with its route, title and the free / Android / coming-soon facts', () => {
		expect(exists('src/routes/peridot/+page.svelte')).toBe(true);
		expect(head).toContain('<title>Peridot</title>');
		expect(text).toContain('Peridot is free');
		expect(text).toContain('Android');
		expect(text).toContain('Coming to Google Play.');
	});

	it('has exactly one Patreon link and its text is the plain name', () => {
		const links = [...body.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)];
		const patreon = links.filter((m) => /patreon/i.test(m[1]));
		expect(patreon).toHaveLength(1);
		expect(patreon[0][1]).toBe(PATREON_URL);
		expect(patreon[0][2].trim()).toBe('Starhold on Patreon');
		expect(PATREON_LINK_TEXT).toBe('Starhold on Patreon');
		expect(links.filter((m) => /^https?:/.test(m[1]))).toHaveLength(1);
	});

	it('never asks: no donate, support us, become a patron, help keep, consider', () => {
		for (const w of ['donate', 'support us', 'become a patron', 'help keep', 'consider', 'early access', 'exclusive']) {
			expect(text.toLowerCase(), w).not.toContain(w);
		}
		expect(text).not.toMatch(/[—!]/);
	});

	it('thanks the patrons and names no one; the dedication comes from the constants file (PERI-10)', () => {
		expect(text).toContain('Thanks Thank you to the patrons. Their support paid for the time to build this.');
		expect(text).toContain(PERIDOT_DEDICATION);
		expect(PERIDOT_DEDICATION).toBe('For the friend who asked me to build this.');
		expect(text).not.toContain('people who support');
		expect(read('src/lib/peridot/page-content.ts')).not.toMatch(/export const \w*SUPPORTERS/);
		expect(body).not.toContain('<li>');
	});

	it('links to the privacy and delete pages, and they link back', () => {
		expect(body).toContain('href="/peridot/privacy"');
		expect(body).toContain('href="/peridot/delete"');
		expect(body).toContain('href="/peridot/terms"');
		expect(read('src/routes/peridot/terms/+page.svelte')).toContain('href="/peridot"');
		expect(read('src/routes/peridot/privacy/+page.svelte')).toContain('href="/peridot"');
		expect(read('src/routes/peridot/delete/+page.svelte')).toContain('href="/peridot"');
	});

	it('is static, links the problem-report form once and is not in the nav or product lists', () => {
		// The hero art (a decorative same-origin <picture> or inline <svg>, picked on the server) is the one allowed image.
		expect(body).not.toMatch(/<(script|form|input|button|iframe|link|style)\b/i);
		expect(body.replace(/<div class="hero-art[\s\S]*?<\/picture>/, '')).not.toMatch(/<img\b/i);
		// PERI-12: one plain link to the form the collector serves; a full page load because it is not a route of this app.
		const feedback = [...body.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].filter((m) => m[1].includes('feedback'));
		expect(feedback).toHaveLength(1);
		expect(feedback[0][1]).toContain('href="/peridot/feedback"');
		expect(feedback[0][1]).toContain('data-sveltekit-reload');
		expect(feedback[0][2].trim()).toBe('Report a problem');
		expect(exists('src/routes/peridot/feedback/+page.svelte')).toBe(false);
		for (const f of ['src/lib/nav.ts', 'static/products.json', 'src/lib/products.ts']) expect(read(f).toLowerCase(), f).not.toContain('peridot');
	});

	it('has no list of supporter names in the page source', () => {
		expect(read('src/routes/peridot/+page.svelte')).not.toMatch(/SUPPORTERS|{#each/);
	});
});

// STAR-301: the site-wide footer "Back the work" link is an ask, so it is hidden under /peridot.
describe('STAR-301 footer on /peridot routes', () => {
	const patreonLinks = (html: string) => [...html.matchAll(/<a\b[^>]*href="([^"]*patreon\.com[^"]*)"[^>]*>([\s\S]*?)<\/a>/g)];

	it('the layout hides the footer link for /peridot and /peridot/* only', () => {
		const layout = read('src/routes/+layout.svelte');
		expect(layout).toContain("page.url.pathname === '/peridot'");
		expect(layout).toContain("page.url.pathname.startsWith('/peridot/')");
		expect(layout).toContain('showBackTheWork=');
	});

	it('Footer renders Back the work by default (home) and omits it when told to', () => {
		expect(patreonLinks(render(Footer).body).map((m) => m[2].trim())).toEqual(['Back the work']);
		expect(patreonLinks(render(Footer, { props: { showBackTheWork: false } }).body)).toHaveLength(0);
	});

	it('/peridot page plus peridot footer has exactly one patreon link, "Starhold on Patreon"; privacy and delete have none', () => {
		const all = patreonLinks(render(Page, { props: { data: { hero: 'chatgpt' } } }).body + render(Footer, { props: { showBackTheWork: false } }).body);
		expect(all.map((m) => m[2].trim())).toEqual(['Starhold on Patreon']);
		for (const P of [PrivacyPage, DeletePage, TermsPage]) {
			expect(patreonLinks(render(P).body + render(Footer, { props: { showBackTheWork: false } }).body)).toHaveLength(0);
		}
	});
});
