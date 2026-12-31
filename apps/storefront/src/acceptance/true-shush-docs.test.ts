// STAR-334 FR-TRUE-08: the Shush docs say what the game does.
// CI cannot read the game's code, so the values are pinned here. The rows named below are in
// specs/STAR-334-true-statements/bugfix.md, which gives the source file and line.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO_ROOT } from './_helpers';

const page = (name: string) =>
	readFileSync(join(REPO_ROOT, 'apps/docs/src/content/docs/shushgame', name), 'utf8').replace(/\s+/g, ' ');

describe('zombie apocalypse page', () => {
	const doc = page('zombie-apocalypse.md');

	// Row store-10: a message with no banned word is a strike.
	it('describes the days', () => {
		expect(doc).toContain('description: "Days 15–21: the dead rise, the rules invert, and clean messages lead to purgatory."');
	});

	// Row store-10: banned words are kept, the rest become groans.
	it('quotes what the bot does', () => {
		expect(doc).toContain('> The bot keeps a zombie’s banned words and turns the rest into groans.');
		expect(doc).not.toContain('must be forbidden');
	});

	// Row store-9: auto-rise replaced the react gate.
	it('says the dead rise by themselves', () => {
		expect(doc).toContain('The dead rise as zombies by themselves when the Apocalypse opens.');
		expect(doc).not.toMatch(/React 🧟|zombie-briefing/);
	});

	// Row store-11: 51% of those alive at the start.
	it('gives the win condition', () => {
		expect(doc).toContain(
			'If 51% of the players alive when the Apocalypse opened are converted, the horde wins and the zombies are restored, including the players they turned. Purgatory still holds until the round ends or staff revive you.'
		);
		expect(doc).not.toMatch(/90%|stay buried/);
	});

	// Row store-10: 3 strikes a day, 5 for the Alpha Zombie.
	it('gives the strike rule', () => {
		expect(doc).toContain(
			'A message with no banned word is a strike. Three strikes in a day (five for the Alpha Zombie; some items won from drops add more) send you to **Purgatory**: **#shushchat** is closed to you and **#purgatory** is where you talk. Buyback, gauntlet and community vote are all refused. The round-end ceremony or a staff revive frees you.'
		);
		expect(doc).not.toMatch(/No warning, no second chance|One clean word|from the shop/);
	});
});

// FR-TRUE-08: the gauntlet is refused while the Apocalypse runs.
describe('gauntlet', () => {
	it('is not offered during the Apocalypse', () => {
		expect(page('how-to-play.md')).toContain('Fail and you wait 24 hours to try again. Not during the Apocalypse.');
	});
});

describe('house rules', () => {
	// Row store-12.
	it('says nothing is for sale', () => {
		const doc = page('how-to-play.md');
		expect(doc).toContain(
			"no evading the Shush with alts or workarounds, and Management's word is final. Shush is free: nothing is for sale."
		);
		expect(doc).not.toMatch(/purchases are 18\+|cosmetic only/);
	});
});

describe('shop page', () => {
	const doc = page('points-roles-shop.md');

	// Row store-13: 300, paid in points.
	it('gives the price of a name colour', () => {
		expect(doc).toContain('`/shop` for the 21 name colours, which cost 300 points each (never money),');
		expect(doc).toContain('and the name colours. sidebar:');
		expect(doc).not.toContain('free name colours');
		expect(doc).not.toContain('which are free');
	});
});
