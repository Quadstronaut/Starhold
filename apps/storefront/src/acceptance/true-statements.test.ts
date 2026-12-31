// STAR-334 FR-TRUE-02 to 05 and FR-SF-05: the store says what the code does.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO_ROOT, collectStrings } from './_helpers';

const source = (p: string) => readFileSync(join(REPO_ROOT, p), 'utf8').replace(/\s+/g, ' ');

async function load(launched: boolean) {
	vi.resetModules();
	vi.doMock('../lib/launch', () => ({
		LAUNCHED: launched,
		pick: <T>(off: T, on: T): T => (launched ? on : off),
		ACCOUNT_URL: 'https://starship.starhold.app'
	}));
	const [copy, catalog] = await Promise.all([import('../lib/content/copy'), import('../lib/content/catalog')]);
	const pledge = (title: string) => copy.principles.find((p) => p.title === title)!.detail;
	const answer = (q: string) => copy.faq.items.find((i) => i.q === q)!.a;
	return { copy, catalog, pledge, answer };
}

afterEach(() => vi.doUnmock('../lib/launch'));

// CI cannot read the products' code. The rows named below are in specs/STAR-334-true-statements/bugfix.md, which gives the
// source file and line. Row store-2: Starbot bills itself, has its own billing portal, and is refunded by hand.
const STARBOT_REFUND = 'For a refund of a Starbot plan bought on its dashboard, write to hello@starhold.dev; a Discord purchase follows Discord’s rules.';
const RETENTION = 'We keep only what each service needs. Most of it is deleted after a stated period; help-desk tickets are deleted when you ask.';

describe('cancel (FR-TRUE-02)', () => {
	it('says where a Starbot plan is refunded, after the cancel sentence', async () => {
		const m = await load(true);
		expect(m.pledge('Cancel any time.')).toContain(`Run out the period or take a prorated refund now. ${STARBOT_REFUND}`);
		expect(m.answer('How do payments and refunds work?')).toContain(
			`Cancel any time: run out the period or take a prorated refund now. ${STARBOT_REFUND}`
		);
	});

	it('leaves the pre-launch wording alone', async () => {
		const m = await load(false);
		expect(m.pledge('Cancel any time.')).not.toContain('Starbot');
		expect(m.pledge('We never sell data.')).toBe('We keep only what each service needs, for a stated period, then delete it.');
	});
});

describe('retention (FR-TRUE-03)', () => {
	it('names the help-desk exception in the pledge and the FAQ', async () => {
		const m = await load(true);
		expect(m.pledge('We never sell data.')).toBe(RETENTION);
		expect(m.answer('What do you keep?')).toBe(`${RETENTION} We never sell data. Details are in the privacy policy.`);
	});

	it('is tied to the policy row that has no fixed period', () => {
		const policy = source('apps/storefront/src/lib/legal/privacy.launched.svelte');
		const open = policy.match(/<tr>(?:(?!<\/tr>).)*No fixed period(?:(?!<\/tr>).)*<\/tr>/g) ?? [];
		expect(open).toHaveLength(1); // none, or a second one: rewrite the summaries in copy.ts
		expect(open[0]).toContain('Help-desk tickets');
	});
});

describe('sign-in (FR-TRUE-04, FR-SF-05)', () => {
	// Row store-7: Nostr sign-in is on.
	it('names both ways in', async () => {
		const m = await load(true);
		expect(m.copy.home.how.steps[1].body).toBe(
			'Sign in through Starship with Google or a Nostr key. The first sign-in creates the account. There is no password.'
		);
		expect(m.catalog.ACCOUNT_CTA.body).toBe(
			'One Starship account works for every product. Creating it is free and needs no card. You sign in with Google or a Nostr key, so there is no new password.'
		);
		expect(m.answer('Is Starship available?')).toContain('Sign in with Google or a Nostr key at starship.starhold.app');
		expect(m.copy.account.description).toContain('Sign in with Google or a Nostr key');
		expect(m.copy.account.body.join(' ')).toContain('Sign in first if you are asked to.');
		expect(m.catalog.NOT_YET.items[0]).toBe(
			'Sign-in is with a Google account or a Nostr key. There is no email and password sign-in.'
		);
		const all = collectStrings({ copy: m.copy, catalog: m.catalog }).join('\n');
		expect(all).not.toMatch(/sign in with Google(?! or a Nostr key)|Google account only/i);
	});

	it('is tied to the policy, which describes the Nostr sign-in', () => {
		expect(source('apps/storefront/src/lib/legal/privacy.launched.svelte')).toContain('Nostr');
	});
});

describe('product lists (FR-TRUE-05)', () => {
	// Row store-15: Lunascribe and Blackhole are sold and are not on these pages.
	it('does not claim to list every product', async () => {
		const { catalog } = await load(true);
		expect(catalog.PRICING.description).toBe('Starhold products, their free tiers and paid plans, on one page.');
		expect(catalog.PRICING.tableHeading).toEqual({ pre: 'Prices in one', em: 'table' });
		expect(catalog.PRODUCTS_PAGE.description).toBe(
			'Starhold products: what each one is, whether you can use it today, and where to open it.'
		);
		expect(catalog.PRODUCTS_PAGE.lede).toBe('What each product here is, whether you can use it today, and where to open it.');
		expect(catalog.PRODUCTS_PAGE.list).toEqual({ pre: 'The', em: 'products' });
		const listed = catalog.productRows().map((r) => r.name);
		expect(listed).not.toContain('Lunascribe');
		expect(listed).not.toContain('Blackhole');
		// The audience pages link the same list.
		expect(source('apps/storefront/src/routes/for/[audience]/+page.svelte')).not.toMatch(/everything I make/i);
	});
});
