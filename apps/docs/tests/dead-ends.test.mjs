// STAR-331 (FR-SF-27): no link or form action on a built docs page leads nowhere or to a removed or moved address.
//   npm run build && npm run test:fleet
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const SITE = 'https://starhold.fyi';

const STARSHIP = 'starship.starhold.app';
// The only Starship addresses a page may name. The plans page alone takes a query.
const STARSHIP_PATHS = ['/', '/account/subscriptions', '/account/billing', '/account/export', '/account/delete', '/data', '/dashboard'];
// Outside hosts the docs link. A new one is added here on purpose, after it was opened and seen.
const OUTSIDE_HOSTS = new Set([
	STARSHIP,
	'starhold.dev',
	'dash.starhold.app', // Starbot
	'domainscanner.starhold.app', // Zenithmark
	'serverscanner.starhold.app', // Umbermark
	'render.starhold.app', // Solatype
	'status.starhold.app', // Heliostat
	'echo.starhold.app',
	'status.starhold.fyi', // the fleet status page
	'starholdsoftware.github.io',
	'github.com',
	'discord.com',
	'discord.gg',
	'shushgame.com'
]);
// starhold.dev paths that no longer hold a page (apps/storefront/src/lib/redirects.ts is the list).
const redirects = readFileSync(join(DIST, '..', '..', 'storefront', 'src', 'lib', 'redirects.ts'), 'utf8');
const RETIRED = new Set([...redirects.matchAll(/^\t'(\/[^']*)'/gm)].map((m) => m[1]));

function walk(dir, out = []) {
	for (const name of readdirSync(dir)) {
		const p = join(dir, name);
		if (statSync(p).isDirectory()) walk(p, out);
		else out.push(p);
	}
	return out;
}
const read = (p) => readFileSync(p, 'utf8');
/** A redirect stub is an old address: nothing may link it. */
const isStub = (html) => /<meta http-equiv="refresh"/i.test(html);
const ids = (html) => new Set([...html.matchAll(/\sid="([^"]*)"/g)].map((m) => m[1]));

function target(path) {
	const p = join(DIST, decodeURIComponent(path));
	for (const c of [p, join(p, 'index.html')]) if (existsSync(c) && statSync(c).isFile()) return c;
	return null;
}

/** Why a link on the page at `route` is wrong, or null. */
function fault(href, route) {
	if (href.startsWith('mailto:')) return /^mailto:[^@\s?]+@starhold\.dev(\?.*)?$/.test(href) ? null : 'mail address that is not ours';
	let url;
	try {
		url = new URL(href, SITE + route);
	} catch {
		return 'not an address';
	}
	if (url.protocol !== 'https:') return 'not an https or mail address';
	if (url.origin === SITE) {
		const file = target(url.pathname);
		if (!file) return 'no such page';
		if (!file.endsWith('.html')) return null;
		const html = read(file);
		if (isStub(html)) return 'moved address';
		if (url.hash && !ids(html).has(decodeURIComponent(url.hash.slice(1)))) return 'no such anchor';
		return null;
	}
	if (!OUTSIDE_HOSTS.has(url.hostname)) return 'outside host that is not on the list (old names included)';
	if (url.hostname === STARSHIP) {
		if (!STARSHIP_PATHS.includes(url.pathname)) return 'not a Starship page a person can open';
		if (url.search && url.pathname !== '/account/subscriptions') return 'Starship bounces this address when it has a query';
	}
	if (url.hostname === 'starhold.dev' && RETIRED.has(url.pathname)) return 'removed or moved path';
	return null;
}

test('every link and form action on a built page leads somewhere that is still there', () => {
	const bad = [];
	let seen = 0;
	for (const file of walk(DIST).filter((f) => f.endsWith('.html'))) {
		const html = read(file);
		if (isStub(html)) continue;
		const route = '/' + relative(DIST, file).replace(/\\/g, '/').replace(/index\.html$/, '');
		const found = [...html.matchAll(/<(?:a|area)\b[^>]*?\shref="([^"]*)"/g), ...html.matchAll(/<form\b[^>]*?\saction="([^"]*)"/g)];
		for (const [, raw] of found) {
			seen++;
			const href = raw.replace(/&#38;|&#x26;|&amp;/g, '&');
			const why = fault(href, route);
			if (why) bad.push(`${route}: ${href}: ${why}`);
		}
	}
	assert.ok(seen > 200, `only ${seen} links read`);
	assert.deepEqual(bad, []);
});

test('a sentence that sends a person somewhere carries the link', () => {
	for (const [page, words, href] of [
		['services/render', 'your dashboard', 'https://render.starhold.app/dashboard'],
		['services/starbot', 'in the dashboard', 'https://dash.starhold.app/dashboard'],
		['log/2026-11-14-launch', 'export what Starhold holds on you', `https://${STARSHIP}/account/export`],
		['log/2026-11-14-launch', 'delete your account', `https://${STARSHIP}/account/delete`]
	]) {
		const html = read(join(DIST, page, 'index.html'));
		assert.ok(html.includes(`<a href="${href}">${words}</a>`), `${page}: "${words}" is not linked to ${href}`);
	}
});

test('the guard refuses what it must', () => {
	for (const href of [
		'/qnix/',
		'/nothing/',
		'/services/#nothing',
		'https://starhold.app/',
		'https://umbermark.starhold.app',
		'https://starhold.dev/cart',
		'https://starship.starhold.app/account'
	])
		assert.notEqual(fault(href, '/'), null, href);
});
