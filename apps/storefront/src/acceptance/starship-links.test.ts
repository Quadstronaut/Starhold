// STAR-331 (FR-SF-14, FR-SF-26): a page that names a place in Starship links that place.
import { describe, it, expect } from 'vitest';
import { render } from 'svelte/server';
import AccountPage from '../routes/account/+page.svelte';
import HomePage from '../routes/+page.svelte';
import PricingPage from '../routes/pricing/+page.svelte';
import { heroPool } from '../lib/heroes';

const S = 'https://starship.starhold.app';
const props = { data: { hero: heroPool[0].id } } as never;

/** [href, visible text] of every link in a piece of markup. */
function links(html: string): [string, string][] {
	return [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => [
		/href="([^"]*)"/.exec(m[1])?.[1] ?? '',
		m[2].replace(/<!--[\s\S]*?-->|<[^>]+>/g, '').replace('→', '').trim()
	]);
}

function section(html: string, id: string): string {
	return new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`).exec(html)![0];
}

describe('FR-SF-14 /account leads to each section', () => {
	const { body } = render(AccountPage, { props });

	it('offers one button per Starship section, then Contact, and no Sign in', () => {
		expect(links(body).map(([href, text]) => [text, href])).toEqual([
			['Manage or cancel plans', `${S}/account/subscriptions`],
			['Receipts and refunds', `${S}/account/billing`],
			['What Starhold holds', `${S}/data`],
			['Export my data', `${S}/account/export`],
			['Delete account', `${S}/account/delete`],
			['Contact', '/contact']
		]);
	});

	it('says what the buttons do', () => {
		expect(body).toContain(
			'Each button below opens that part of your Starship account. Sign in with Google first if you are asked to. Write to me if something is wrong.'
		);
	});
});

describe('FR-SF-26 home and pricing link the place they name', () => {
	const home = render(HomePage, { props }).body;

	it('the "Use it" step links export and delete', () => {
		const access = section(home, 'access');
		expect(access).toContain(
			'Start on the free tier, or buy a paid plan when you need more. Export your data or delete your account from your Starship account.'
		);
		expect(links(access)).toEqual([
			[`${S}/account/export`, 'Export your data'],
			[`${S}/account/delete`, 'Delete your account']
		]);
	});

	it('the "Cancel any time." pledge offers cancel next to the refund policy', () => {
		const pledge = /Cancel any time\.[\s\S]*?<\/li>/.exec(section(home, 'principles'))![0];
		expect(links(pledge)).toEqual([
			['/legal/refunds', 'Refund policy'],
			[`${S}/account/subscriptions`, 'Cancel or change a plan']
		]);
	});

	it('the pricing payment paragraph carries the same link', () => {
		const paying = section(render(PricingPage, { props }).body, 'paying');
		expect(links(paying)).toEqual([
			['/legal/refunds', 'Refund policy'],
			[`${S}/account/subscriptions`, 'Cancel or change a plan']
		]);
	});
});
