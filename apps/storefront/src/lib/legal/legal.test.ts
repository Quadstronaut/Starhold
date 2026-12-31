// STAR-142: legal documents in both launch states, and their plain-text twins.
//   prelaunch : the sources are byte-for-byte what origin/master served before the switch existed.
//   launched  : the text the operator approved on 2026-11-13, with Terms section 9 and the two Patreon rows of the
//               Privacy Policy as approved on 2026-11-14 (STAR-272 option C: a tier-named Discord role, nothing else), pinned by the same hash Starhold Account's
//               release gate computes (gate.legal_hash), so the served text can be checked against it.
//               Privacy Policy amended after launch (STAR-271, DRAFT until the operator approves): Postmark named as the
//               email provider, the invite-request rows removed, dated 2026-11-14.
//               Amended 2026-11-17 (operator approved): the QNix notice renamed DysonSphere (QNIX-45) and a
//               voicemail line with 90-day retention added (STAR-292).
//               Amended 2026-11-15 (STAR-155, operator approved): cookies, the Patreon data held and its 30 day
//               deletion, and the Shush row now say what the code does.
//               Amended 2026-11-17 (LEGAL-3, operator approved, all three documents): postal address, Google mailbox and
//               Porkbun as recipients, independent controllers relabelled, minimum age 16, "within one month",
//               purchase-record basis, account and abuse retention rows, deletion timing, Product updates email, Turnstile.
//               Amended 2026-11-19 (STARBOT-28, operator standing approval): Starbot is one shared bot. The Privacy row says it
//               applies from the day Starbot opens; the bot-token deadline is removed from the Refund Policy.
//               Amended 2026-11-19 (LEGAL-4, operator ruling): Privacy only. Starbot stores no bot token; when Starbot is
//               removed from a server, that server's data is deleted right away (was 48 hours later).
//               Amended 2026-11-19 (LEGAL-4, second pass): Privacy only. Up to two servers per paid subscription, purchases
//               inside Discord, and Starbot sends no email (its Postmark mentions removed).
//               Amended 2026-11-19 (LEGAL-4, third pass, all three documents): Polar is named as the seller and Stripe as
//               the card processor Polar uses (https://polar.sh/legal/payment-processor-partners).
//               Amended 2026-11-19 (LEGAL-4, fourth pass): Privacy only. A paid Starbot plan on no server: the Starhold
//               Account sends a service message; Starbot still stores no address.
//               Amended 2026-11-19 (LEGAL-4, fifth pass): Privacy only. The Starbot row says the Starhold Account holds
//               the email address if it was shared at sign-in; no shared address means the dashboard notice only.
//               Amended 2026-11-20 (STARBOT-45, operator approved): Terms section 8a Starbot; Privacy Starbot row says a removed
//               server stops at once and its data, backup copy included, goes within about five minutes.
//               Amended 2026-11-20 (STARBOT-45, operator approved): Privacy Starbot row opens with "This row applies to
//               Starbot." (was "This row applies from the day Starbot opens; Starbot is not available yet.").
//               Amended 2026-11-20 (STARBOT-45, operator: implement, lawyer reviews the live site): Privacy Starbot
//               retention cell says the backup copy goes once (self-delete included); Refunds says a plan bought inside
//               Discord is refunded under Discord's rules, through Discord.
//               Amended 2026-11-20 at the Starbot open (STARBOT-45): Privacy section heading and note no longer say the
//               Starbot row applies "from the day Starbot opens".
//               Amended 2026-11-21 (SHIP-6, DRAFT, NOT YET APPROVED OR PUBLISHED): Terms section 6 and the Refund Policy
//               say a plan is monthly or yearly, a yearly plan renews once a year with an email about 30 days before,
//               moving between monthly and yearly is cancel-then-start, and a yearly prorated refund covers the unused year.
//               Amended 2026-11-21 (SHIP-6, operator ruling on upgrades): an upgrade is charged in full and starts that
//               day; the old plan's unused part is refunded pro rata with nothing held back; yearly -> monthly is cancel-then-start.
//               Amended 2026-11-26 (ECHO-1, approved by operator delegation 2026-11-25, published 2026-11-26): Privacy only. Echo (echo.starhold.app) row in section 3 and an Echo
//               request-counter row in section 6. Previously approved privacy hash: 8d2d9ef6bf9de0652321f1d0819ce191a313b8f7d4ba04fc8a1ad34d77cd11b8.
//               Amended 2026-12-01 (STAR-315, shipped under the operator's standing rule "fix untrue or stale legal text and ship it with gate re-approval; the lawyer reviews the live site"; published 2026-12-01): Privacy only. Not-yet-live features (Nostr sign-in, support bot, Anthropic) are worded "if/when you use". Starbot row: "Starbot holds no
//               message text" replaced by what it really keeps (text typed into its commands and forms; Logging memory cache), plus the
//               Feeds sentence (STARBOT-46). New rows: Nostr sign-in (SHIP-4), support bot and Anthropic as its AI provider
//               (STAR-182), two retention rows. Previously approved privacy hash: 94503628656c6ac6e43d648e39cddbca5cd39d355a53788d31112d45c6ce7ed2.
//               Amended 2026-12-01 (STAR-305, same standing rule; NOT YET PUBLISHED: needs the storefront deploy and the gate re-approval in one sitting): Privacy only. The sentence that lists the
//               products with their own privacy notice now names Lunascribe and Blackhole too. Previously approved privacy hash: 3cef5856a2fcf7a426c98a1e074c32bb0744183965b2ebab4fba4f22b6ae0a51.
//               Amended 2026-12-10 (STAR-319, operator ruling "reword to the truth"; NOT YET APPROVED OR PUBLISHED: needs the operator's approval of this text, the storefront deploy and the gate re-approval in one sitting): Privacy only. The DysonSphere notice list is kept
//               24 months, or sooner if you write to ask (table row and section 8); the "one notice, then delete" promise had no code behind it. Previously approved privacy hash: 1f00c4bd7d201c70f9b31f867811b5785ae78b4478ecb394e1d4c72ec285aed4.
//               Amended 2026-12-10 (STAR-319, same standing rule; published with the gate re-approval in one sitting): Privacy only. Starbot retention: expired sign-in sessions and form security tokens are deleted within one hour after expiry; Starbot billing records are kept seven years after the account's last billing event, then deleted (STARBOT-47 retention sweep, live 2026-12-10). The DysonSphere text above ships in the same change. Previously approved privacy hash: 1f00c4bd7d201c70f9b31f867811b5785ae78b4478ecb394e1d4c72ec285aed4.
//               Amended 2026-12-11 (STAR-319, same standing rule; published with the gate re-approval in one sitting): Privacy only. Starbot: a credential a server manager gives a paid module is stored encrypted, never shown again, used only for that module in that server, listed by name and date in the data export, and deleted with the module's data after the payment grace period or with the server's data (STARBOT-47 dashboard secrets form, PR 104); a data-sync key goes to the data source the sync is set up for. Section 6 row: Discord bot admin audit records, help-desk ticket events and the published-posts list are deleted automatically after 1 year (QNOT-7). Previously approved privacy hash: 0b17f1d9cf282b14a1df84c23348c0a2034edb76307f5c8dd4f6832dd63106b3.
//               Amended 2026-12-11 (STAR-319, same standing rule; published with the gate re-approval in one sitting): Privacy only. Only the two `Last updated` stamps change, 2026-12-01 to 2026-12-11 (the text had changed on 2026-12-10 and 2026-12-11 without it). Guard: PRIVACY_VERSIONS pins date + date-neutral body hash together. Previously approved privacy hash: 8bf57fc9a928b71c868c6822c93deddf6d1d6dd902f5ca3ca8ec0ecaf7e4a986.
//               Amended 2026-12-31 (STAR-330, approved by the operator 2026-12-31; published with the gate re-approval in one sitting): all three. The sign-in product's name only, "Starhold Account" to "Starship", and the dates. Previously approved hashes: terms 21e50247c66fedaa8ce65a2e6532629f73de01779f140183914736606be6f372, privacy 8fbc0a1e53d588fd4d29deae8863876e7e2563e6b355b7c4b665c0784f4f4045, refunds 41d8837e8e4cd9a6f639a7f6776d45beee9a02c0cee93da7cf4d29a091bc6877.
//               Amended 2026-12-31 (STAR-331, approved with its spec; published 2026-12-31): all three. No word changes: the places already named (account page, Subscription Management page) are links to Starship. Same day as STAR-330, so the date and the newest PRIVACY_VERSIONS entry's date stay. Previously approved hashes: terms 1a474e78cc54584947946528a6c40b2c14b7cc948c904f9468641324a5a7cded, privacy 146beca7f4dfe0a50eee3f7c83195a1e4122d55d76139c297b1fcb82ddfc2614, refunds abd1b1192e747015b00d875ba8e45e3c3697e10e6838fa5cbb16f0638c3fd3e1.
//               Amended 2026-12-31 (STAR-334, approved with its spec; NOT YET PUBLISHED: needs the storefront deploy and the gate re-approval in one sitting): all three. Terms and Refunds: the yearly reminder names its condition, and cancel says where each plan is cancelled. Terms: sign-in is with Google or a Nostr key. Privacy: help-desk tickets have no fixed period, and the Polar row names amount and dates. Privacy and Refunds: Starship account data goes first, then each product is asked to delete its data. Same day as STAR-330 and STAR-331, so the date and the newest PRIVACY_VERSIONS entry's date stay. Previously approved hashes: terms cb9e2b2799140aceea82e7f04467c34956dfe0f552d1a9669caedd9e7dfd3c29, privacy 200070c59a3c05dc66a4b0ac32e38c892bb9bdf0d38d5c7886fff0a1e0631687, refunds cc49dc02cfe0b5c13ed4b8371cbd9a07ad1ee9cb5f6599a78b5b0f2a21e5bdd0.
//   both      : /legal/<name>.txt is the same document as the HTML page, deterministic, text/plain.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from 'svelte/server';
import { APP_ROOT } from '../../acceptance/_helpers';
import { documentsByState } from './index';
import { htmlToText } from './text';

const KEYS = ['terms', 'privacy', 'refunds'] as const;

/** Mirror of starship.gate.legal_hash: LF, outer blanks stripped, trailing whitespace per line stripped. */
const legalHash = (s: string) =>
	createHash('sha256')
		.update(s.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim().split('\n').map((l) => l.trimEnd()).join('\n'), 'utf8')
		.digest('hex');
const sha = (s: string) => createHash('sha256').update(s, 'utf8').digest('hex');

// sha256 of the pre-launch page source (LF) as it stands on origin/master.
const PRELAUNCH_SOURCE_SHA: Record<(typeof KEYS)[number], string> = {
	terms: '8aa1646e74c7c346a6b1e7d65f1d7891ac4dcf6b3d53cdf8da246d58cbbeb458',
	privacy: '66adc0065a873d607bfef0029457460a200264f71e568ca0388e30f046ae2911',
	refunds: '89a9f2257aee0430bc95e35bf54aa8d148d9b9ffa09ef58b33c306a0c91e7eec'
};

// The approved launch text, as legal_hash sees the served /legal/<name>.txt. Changing the wording changes these:
// that is the point. Re-approve, then update the hashes here and on production Starship (deploy/DEPLOY.md, Launch day).
const APPROVED_LAUNCH_HASH: Record<(typeof KEYS)[number], string> = {
	terms: '6cae25cee0f94a97e2a2fc26277ca1fb5c13fbcaf955a5ac29f22b64b8c06fcc',
	privacy: '82a773f581630fb6435e418d62ca6f374405787731da096918d0fbe4b832d87a',
	refunds: 'a309be063c2541e449f0fab0a18c6bc2903590c8d51bad6712bacff9eda99716'
};

// Privacy versions, oldest first (see the guard test in 'launched state').
const PRIVACY_VERSIONS: { date: string; body: string }[] = [
	{ date: '2026-12-01', body: 'ef69c52955af827ef1c3827733d28294ae9bc18735e6765e2c96b84db9b52eb5' }, // 695063d, STAR-305
	{ date: '2026-12-11', body: '99cf484a1fc60c89406e951713bbeca43d441be4d65df92883fc70486a81bf3c' }, // STAR-319, PR 354 + 362 wording
	{ date: '2026-12-31', body: '41818a8cd0bc0c52fe0c4ef626a5557d67aee35c939dc5870217bc6b19223532' } // STAR-330 name, STAR-331 links, then STAR-334 sentences, same day
];

const textOf = (state: 'prelaunch' | 'launched', k: (typeof KEYS)[number]) =>
	htmlToText(render(documentsByState[state][k]).body);

/** What a reader sees: tags and comments gone, entities decoded, whitespace collapsed. */
const visible = (html: string) =>
	html
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/<\/?(a|strong|em)\b[^>]*>/g, '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
		.replace(/\s+/g, ' ')
		.trim();

/** The .txt with its own decoration (bullets, table bars, link targets) removed. */
const undecorated = (txt: string) =>
	txt
		.replace(/^(- |\d+\) )/gm, '')
		.replace(/ \((https?:\/\/[^)\s]+|[^)\s]+@[^)\s]+)\)/g, '')
		.replace(/ \| /g, ' ')
		.replace(/\s+/g, ' ')
		.trim();

describe('legal documents · pre-launch state is exactly today\'s text', () => {
	for (const k of KEYS)
		it(`${k}: source equals origin/master's page`, () => {
			const src = readFileSync(join(APP_ROOT, `src/lib/legal/${k}.prelaunch.svelte`), 'utf8').replace(/\r\n/g, '\n');
			expect(sha(src)).toBe(PRELAUNCH_SOURCE_SHA[k]);
		});
});

describe('legal documents · launched state', () => {
	for (const k of KEYS) {
		it(`${k}: approved text, hashed as the release gate hashes it`, () => {
			expect(legalHash(textOf('launched', k))).toBe(APPROVED_LAUNCH_HASH[k]);
		});
		it(`${k}: none of the pre-launch or early-access statements`, () => {
			const t = textOf('launched', k);
			// Whole phrases: "QNix has not opened" (the 24-month rule) is true at launch, not a closed-gate claim.
			for (const w of ['paused', 'under construction', 'no sign-in', 'not open', 'early access'])
				expect(t, w).not.toMatch(new RegExp('\\b' + w + '\\b', 'i'));
		});
	}
	// STAR-330 (sign-in product renamed to Starship, approved 2026-12-31): Terms and Refunds re-dated with it. Before: 2026-11-21, SHIP-6.
	const LAUNCHED_DATE: Record<(typeof KEYS)[number], string> = { terms: '2026-12-31', privacy: PRIVACY_VERSIONS[PRIVACY_VERSIONS.length - 1].date, refunds: '2026-12-31' };
	it('dated (LEGAL-4, SHIP-6); pre-launch keeps master\'s date', () => {
		for (const k of KEYS) {
			expect(textOf('launched', k)).toContain('Last updated ' + LAUNCHED_DATE[k]);
			expect(textOf('prelaunch', k)).toContain('Last updated 2026-10-24');
		}
	});
	// STAR-319 (2026-12-11): the privacy text changed on 2026-12-10 and 2026-12-11 while its "Last updated" stayed 2026-12-01.
	// Guard: every privacy version is pinned as { date, body } where body = sha256 of privacy.launched.svelte (LF) with the date
	// stamps neutralised. Editing the wording changes the body hash, so the newest entry must be replaced by a NEW entry with
	// a LATER date (the old entry stays); the page must carry that date.
	const LAUNCHED_DATE_RE = /Last updated \d{4}-\d{2}-\d{2}/g;
	const privacyBodyHash = () =>
		sha(readFileSync(join(APP_ROOT, 'src/lib/legal/privacy.launched.svelte'), 'utf8').replace(/\r\n/g, '\n').replace(LAUNCHED_DATE_RE, 'Last updated DATE'));
	it('privacy: wording and "Last updated" move together (pinned date + body pair)', () => {
		const dates = PRIVACY_VERSIONS.map((v) => v.date);
		expect([...dates].sort()).toEqual(dates);
		expect(new Set(dates).size).toBe(dates.length);
		expect(new Set(PRIVACY_VERSIONS.map((v) => v.body)).size).toBe(PRIVACY_VERSIONS.length);
		const latest = PRIVACY_VERSIONS[PRIVACY_VERSIONS.length - 1];
		expect(privacyBodyHash(), 'privacy wording changed: add a new { date, body } entry with a later date and re-date the page').toBe(latest.body);
		const stamps = readFileSync(join(APP_ROOT, 'src/lib/legal/privacy.launched.svelte'), 'utf8').match(LAUNCHED_DATE_RE) ?? [];
		expect(stamps).toHaveLength(2);
		for (const s of stamps) expect(s).toBe('Last updated ' + latest.date);
	});	it('the privacy policy names Google as the sign-in provider', () => {
		expect(textOf('launched', 'privacy')).toContain('Google | Sign-in provider for Starship.');
		expect(textOf('prelaunch', 'privacy')).not.toContain('Sign-in provider');
	});
});

// STAR-331 (FR-LEG-08): a place the launched documents name is a link to that place, and no word changes.
describe('legal documents · the places named are links', () => {
	const S = 'https://starship.starhold.app';
	const PLACES = `${S}/`;
	const places = (k: (typeof KEYS)[number]) =>
		[...render(documentsByState.launched[k]).body.matchAll(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)]
			.filter((m) => m[1].startsWith(PLACES))
			.map((m) => [m[2], m[1].slice(S.length)]);

	it('terms: export and delete lead to /data, Subscription Management to the plans', () => {
		expect(places('terms')).toEqual([
			['account page', '/data'],
			['Subscription Management page', '/account/subscriptions']
		]);
	});
	it('privacy: the two export and delete sentences lead to /data', () => {
		expect(places('privacy')).toEqual([
			['account page', '/data'],
			['account page', '/data']
		]);
	});
	it('refunds: the plans page and account deletion', () => {
		expect(places('refunds')).toEqual([
			['Subscription Management page', '/account/subscriptions'],
			['account page', '/account/delete']
		]);
	});
});

describe('legal documents · plain text twin', () => {
	for (const state of ['prelaunch', 'launched'] as const)
		for (const k of KEYS) {
			it(`${state}/${k}: text carries the same words as the HTML page`, () => {
				const html = render(documentsByState[state][k]).body;
				expect(undecorated(textOf(state, k))).toBe(visible(html));
			});
			it(`${state}/${k}: stable shape (LF, no trailing blanks, one final newline, deterministic)`, () => {
				const t = textOf(state, k);
				expect(t).not.toContain('\r');
				expect(t.split('\n').some((l) => l !== l.trimEnd())).toBe(false);
				expect(t.endsWith('\n') && !t.endsWith('\n\n')).toBe(true);
				expect(textOf(state, k)).toBe(t);
				expect(t).not.toMatch(/<|&amp;|&#/);
			});
		}
});

describe('legal documents · switch drives the page and the endpoint together', () => {
	afterEach(() => vi.doUnmock('../launch'));
	for (const launched of [false, true]) {
		it(`LAUNCHED=${launched}: endpoint serves text/plain and the active state's text`, async () => {
			vi.resetModules();
			vi.doMock('../launch', () => ({ LAUNCHED: launched, pick: <T>(off: T, on: T): T => (launched ? on : off) }));
			const { render: freshRender } = await import('svelte/server');
			const { legalTextResponse } = await import('./response');
			const { documents } = await import('./index');
			for (const k of KEYS) {
				const res = legalTextResponse(k);
				expect(res.headers.get('content-type')).toBe('text/plain; charset=utf-8');
				const body = await res.text();
				expect(body).toBe(htmlToText(freshRender(documents[k]).body));
				expect(body).toBe(textOf(launched ? 'launched' : 'prelaunch', k));
			}
		});
	}
});