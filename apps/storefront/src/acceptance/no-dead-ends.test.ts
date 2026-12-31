// STAR-331 (FR-SF-27): no dead link, no retired address, no bare answer to a browser.
// Every page is rendered in both launch states; every link and form action on it must lead to a page or file of
// this site, or to an outside address written down here.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { APP_ROOT, REPO_ROOT, SRC, srcFiles, relative } from './_helpers';
import { redirectFor } from '../lib/redirects';
import { AUDIENCES } from '../lib/content/catalog';
import { heroPool } from '../lib/heroes';

const state = vi.hoisted(() => ({ status: 404 }));
vi.mock('$app/state', () => ({ page: { get status() { return state.status; }, url: new URL('https://starhold.dev/') } }));

const STARSHIP = 'starship.starhold.app';
/** The only Starship addresses a page may name. The plans page alone takes a query. */
const STARSHIP_PATHS = ['/', '/account/subscriptions', '/account/billing', '/account/export', '/account/delete', '/data', '/dashboard'];
/** Outside hosts the storefront links. A new one is added here on purpose, after it was opened and seen. */
const OUTSIDE_HOSTS = [
	STARSHIP,
	'dash.starhold.app', // Starbot
	'domainscanner.starhold.app', // Zenithmark
	'serverscanner.starhold.app', // Umbermark
	'render.starhold.app', // Solatype
	'status.starhold.app', // Heliostat
	'scribe.starhold.app', // Lunascribe
	'echo.starhold.app',
	'blackhole.starhold.app',
	'starhold.fyi', // the docs
	'status.starhold.fyi', // the fleet status page
	'discord.com',
	'discord.gg',
	'github.com',
	'polar.sh',
	'www.patreon.com',
	'shushgame.com',
	'starholdsoftware.github.io', // the outage reader
	// the privacy policy names the recipients' own notices
	'policies.google.com',
	'postmarkapp.com',
	'www.cloudflare.com'
];
/** Paths on starhold.dev that another service answers (deploy/Caddyfile.vps routes them). */
const SERVED_ELSEWHERE: Record<string, string> = {
	'/peridot/feedback': 'the Peridot feedback service (ops/peridot-feedback)'
};
/** The business phone line. */
const PHONE = 'tel:+15203147936';
/** Addresses a browser never opens as a page: scripts, programs and feed readers. */
const MACHINE: Record<string, string> = {
	'/api/intake': 'POST from the contact form script',
	'/api/dysonsphere': 'POST from the DysonSphere form script',
	'/api/qnix': 'old name of the DysonSphere POST, kept for open tabs',
	'/changelog/rss.xml': 'the changelog feed, for feed readers',
	'/legal/terms.txt': 'plain text read by the Starship release gate',
	'/legal/privacy.txt': 'plain text read by the Starship release gate',
	'/legal/refunds.txt': 'plain text read by the Starship release gate',
	'/sitemap.xml': 'for crawlers'
};

const routeFiles = (name: string) =>
	srcFiles([name], join(SRC, 'routes')).map((f) => relative(f).replace(/^src\/routes/, '').replace(new RegExp(`/${name.replace(/[+.]/g, '\\$&')}$`), '') || '/');

const PAGE_ROUTES = routeFiles('+page.svelte');
const SERVER_ROUTES = routeFiles('+server.ts');

/** Is this path a page, a server address or a static file of the site? */
function resolves(path: string): boolean {
	const p = path.length > 1 ? path.replace(/\/$/, '') : path;
	if (p.startsWith('/for/')) return AUDIENCES.some((a) => `/for/${a.id}` === p);
	if (PAGE_ROUTES.includes(p) || SERVER_ROUTES.includes(p)) return true;
	const file = join(APP_ROOT, 'static', p);
	return existsSync(file) && statSync(file).isFile();
}

/** Why a link is wrong, or null. `ids` are the anchors of the page it stands on; `home` those of "/". */
export function fault(href: string, ids: Set<string>, home: Set<string>): string | null {
	if (href.startsWith('mailto:')) return /^mailto:[^@\s?]+@starhold\.dev(\?.*)?$/.test(href) ? null : 'mail address that is not ours';
	if (href === PHONE) return null;
	if (href.startsWith('#')) return ids.has(href.slice(1)) ? null : 'no such anchor on the page';
	if (href.startsWith('/') && !href.startsWith('//')) {
		const url = new URL(href, 'https://starhold.dev');
		if (redirectFor(url.pathname)) return 'removed or moved path';
		if (url.pathname in SERVED_ELSEWHERE) return null;
		if (!resolves(url.pathname)) return 'no route';
		if (url.pathname === '/' && url.hash && !home.has(url.hash.slice(1))) return 'no such anchor on the home page';
		return null;
	}
	if (!href.startsWith('https://')) return 'not an https, mail or site address';
	const url = new URL(href);
	if (url.hostname === 'starhold.dev') return fault(url.pathname + url.search + url.hash, ids, home);
	if (!OUTSIDE_HOSTS.includes(url.hostname)) return 'outside host that is not on the list (old names included)';
	if (url.hostname === STARSHIP) {
		if (!STARSHIP_PATHS.includes(url.pathname)) return 'not a Starship page a person can open';
		if (url.search && url.pathname !== '/account/subscriptions') return 'Starship bounces this address when it has a query';
	}
	return null;
}

const attr = (html: string, re: RegExp) => [...html.matchAll(re)].map((m) => m[1].replace(/&amp;/g, '&'));
const targets = (html: string) => [
	...attr(html, /<(?:a|area)\b[^>]*?\shref="([^"]*)"/g),
	...attr(html, /<form\b[^>]*?\saction="([^"]*)"/g),
	...attr(html, /<button\b[^>]*?\sformaction="([^"]*)"/g)
];
const anchors = (html: string) => new Set(attr(html, /\sid="([^"]*)"/g));

/** Every page, the header, both footers and the error page, rendered in one launch state. */
async function renderSite(launched: boolean): Promise<Map<string, string>> {
	vi.resetModules();
	vi.doMock('../lib/launch', () => ({
		LAUNCHED: launched,
		ACCOUNT_URL: `https://${STARSHIP}`,
		pick: <T>(off: T, on: T): T => (launched ? on : off)
	}));
	const { render } = await import('svelte/server');
	const modules = import.meta.glob<{ default: import('svelte').Component<Record<string, unknown>> }>([
		'../routes/**/+page.svelte',
		'../routes/+error.svelte',
		'../lib/components/Header.svelte',
		'../lib/components/Footer.svelte'
	]);
	const out = new Map<string, string>();
	const draw = async (name: string, file: string, props: Record<string, unknown> = {}) => {
		const { body } = render((await modules[file]()).default, { props });
		out.set(name, body);
	};
	const data = { hero: heroPool[0].id, intent: 'contact', product: '', service: '' };
	for (const route of PAGE_ROUTES) {
		const file = `../routes${route === '/' ? '' : route}/+page.svelte`;
		if (route === '/for/[audience]') for (const a of AUDIENCES) await draw(`/for/${a.id}`, file, { data: { ...data, audience: a.id } });
		else await draw(route, file, { data });
	}
	await draw('header', '../lib/components/Header.svelte');
	await draw('footer', '../lib/components/Footer.svelte', { showBackTheWork: true });
	for (const status of [400, 401, 403, 404, 429, 500, 503]) {
		state.status = status;
		await draw(`error ${status}`, '../routes/+error.svelte');
	}
	return out;
}

afterEach(() => vi.doUnmock('../lib/launch'));

describe.each([true, false])('FR-SF-27 · LAUNCHED=%s', (launched) => {
	it('every link and form action leads somewhere that is still there', async () => {
		const site = await renderSite(launched);
		const home = anchors(site.get('/')!);
		const chrome = anchors(site.get('header')! + site.get('footer')!);
		const bad: string[] = [];
		let seen = 0;
		for (const [name, html] of site) {
			const ids = new Set([...anchors(html), ...chrome]);
			for (const href of targets(html)) {
				seen++;
				const why = fault(href, ids, home);
				if (why) bad.push(`${name}: ${href}: ${why}`);
			}
		}
		expect(seen).toBeGreaterThan(100); // the reader still finds the links
		expect(bad).toEqual([]);
	}, 60_000);
});

describe('FR-SF-27 · what another service answers is routed there by the web server', () => {
	it.each(Object.keys(SERVED_ELSEWHERE))('%s', (path) => {
		const edge = readFileSync(join(REPO_ROOT, 'deploy', 'Caddyfile.vps'), 'utf8');
		expect(edge).toContain(path);
	});
});

describe('FR-SF-27 · what the guard refuses', () => {
	const none = new Set<string>();
	it.each([
		'/cart',
		'/how-it-runs',
		'/nothing',
		'#nothing',
		'/#nothing',
		'http://starhold.fyi',
		'https://starhold.app/x',
		'https://umbermark.starhold.app',
		'https://zenithmark.starhold.app/plans',
		'https://starship.starhold.app/account',
		'https://starship.starhold.app/account/billing?return=x',
		'mailto:someone@example.com'
	])('%s', (href) => {
		expect(fault(href, none, none)).not.toBeNull();
	});
});

describe('FR-SF-27 · plain text and JSON are for machines only', () => {
	it('every address that answers with something other than a page is listed with its reason', () => {
		expect([...SERVER_ROUTES].sort()).toEqual(Object.keys(MACHINE).sort());
		for (const reason of Object.values(MACHINE)) expect(reason.length).toBeGreaterThan(5);
	});

	it('the only other files a browser can be sent to as text are the two for crawlers and product lists', () => {
		const files = readdirSync(join(APP_ROOT, 'static')).filter((f) => /\.(txt|json)$/.test(f));
		expect(files.sort()).toEqual(['products.json', 'robots.txt']);
	});
});
