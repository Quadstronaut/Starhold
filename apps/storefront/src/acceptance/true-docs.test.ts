// STAR-334 FR-TRUE-02, 04, 06, 07: the docs start page and the Starbot page say what the code does.
// CI cannot read the products' code, so the values are pinned here. The rows named below are in
// specs/STAR-334-true-statements/bugfix.md, which gives the source file and line.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { REPO_ROOT } from './_helpers';

const DOCS = join(REPO_ROOT, 'apps/docs/src/content/docs');
const read = (p: string) => readFileSync(join(DOCS, p), 'utf8').replace(/\s+/g, ' ');

describe('docs start page', () => {
	const doc = read('index.mdx');

	// Row store-7: Nostr sign-in is on.
	it('names both ways to sign in, there and on the services page', () => {
		expect(doc).toContain('sign in with Google or a Nostr key at <a href="https://starship.starhold.app">');
		expect(read('services/index.md')).toContain('(https://starship.starhold.app) with Google or a Nostr key.');
	});

	// Row store-2: Starbot has its own billing portal.
	it('says where a Starbot plan is cancelled', () => {
		expect(doc).toContain('take a prorated refund. A Starbot plan bought on its dashboard or in Discord is cancelled there.');
	});

	it('promises only what every service page holds', () => {
		expect(doc).toContain('Starship is open. Each service page says what the service does and how to get in.');
		expect(doc).toContain('<a href="/services/">What each service does<span class="verifier">service pages</span></a>');
		expect(doc).not.toMatch(/what is not there yet|what is not built/);
		const services = read('services/index.md');
		expect(services).toContain('Each page says what the service does today and how to get in.');
		expect(services).not.toMatch(/Every service Starhold hosts|rules\]\(\/\) it already meets/);
		// Tied to the pages themselves: each one says what it does (a description) and links the place to get in.
		for (const name of readdirSync(join(DOCS, 'services')).filter((n) => n !== 'index.md')) {
			const page = read(`services/${name}`);
			expect(page, name).toMatch(/description: \S/);
			expect(page, name).toMatch(/https:\/\/[a-z.]*(starhold\.(app|dev)|shushgame\.com)|\/shushgame\//);
		}
	});
});

describe('Starbot page', () => {
	const doc = read('services/starbot.md');

	// Row store-17: no server can set an auto-role or reaction roles, and Starbot does not ask for these permissions.
	it('names only features and permissions Starbot has', () => {
		expect(doc).toContain('Welcome (a greeting for new members)');
		expect(doc).toContain('which powers welcome messages and member join, leave and role logs.');
		expect(doc).toContain('Giveaways and Suggestions need no extra permission.');
		expect(doc).toContain('Forms and tickets adds Create Public Threads.');
		expect(doc).not.toMatch(/auto-role|reaction and button roles|Add Reactions|Create Private Threads|Manage Threads/i);
	});

	// Row store-4: Logging holds the text Discord gave it, in memory, for 24 hours.
	it('says what message text is kept', () => {
		expect(doc).toContain(
			'that a message was edited or deleted (with its text only when Discord gave Starbot the text, for example because it mentioned Starbot)'
		);
		expect(doc).toContain(
			'It does not use the Message Content intent, so Discord gives it the text of only a few messages, such as ones that mention it.'
		);
		expect(doc).toContain(
			'Starbot does not save the messages people send. It does keep what is typed into its commands and forms, and Logging holds message text Discord gave it in memory for up to 24 hours.'
		);
		expect(doc).not.toMatch(/does not read what people write|keeps no message text|without its text|message-text logging/);
	});
});
