import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LAUNCHED } from './launch';
import { copyFor, errFallbackSrc, errSrcset, errSvg, pickErr, poolFor, signInLine } from './errors';

describe('shared error set', () => {
	it('has the shared copy for 404 and 500, and the default for unknown codes', () => {
		expect(copyFor(404)).toMatchObject({ code: '404', title: 'I cannot find that page' });
		expect(copyFor(500).title.length).toBeGreaterThan(3);
		expect(copyFor(500).explanation.length).toBeGreaterThan(20);
		expect(copyFor(418)).toMatchObject({ code: '418', title: 'Something went wrong' });
	});

	it('the sign-in words of the 401 text become a link to Starship, and nothing of the text is lost', () => {
		const text = 'For signed-in accounts. Sign in with Starship, then open it again.';
		const l = signInLine(text)!;
		expect(l).toEqual({ before: 'For signed-in accounts. ', words: 'Sign in with Starship', href: 'https://starship.starhold.app/', after: ', then open it again.' });
		expect(signInLine(copyFor(404).explanation)).toBeNull();
		if (LAUNCHED) {
			const e = copyFor(401).explanation;
			const s = signInLine(e)!;
			expect(s.before + s.words + s.after).toBe(e);
			expect(e).not.toMatch(/https?:/);
		}
	});

	it('the error page renders that link', () => {
		expect(readFileSync('src/routes/+error.svelte', 'utf8')).toContain('<a href={signIn.href}>{signIn.words}</a>');
	});

	it('status is kept: the code shown is the status received', () => {
		for (const s of [400, 403, 404, 429, 500, 503]) expect(copyFor(s).code).toBe(String(s));
	});

	it('draws the image from the pool of that status; first entry is the no-JS fallback', () => {
		const m = (c: number) => JSON.parse(readFileSync(join('static/errors', String(c), 'manifest.json'), 'utf8'));
		for (const s of [404, 500, 429]) {
			const pool = poolFor(s);
			expect(pool.map((e) => e.id)).toEqual(m(s).entries.map((e: { id: string }) => e.id));
			const seen = new Set(Array.from({ length: 300 }, () => pickErr(pool)!.id));
			expect([...seen].sort()).toEqual(pool.map((e) => e.id).sort());
			for (const e of pool) {
				if (e.kind === 'svg') expect(errSvg(s, e)).toContain('<svg');
				else for (const u of [errFallbackSrc(s, e), ...errSrcset(s, e, 'avif').split(', ').map((x) => x.split(' ')[0])]) expect(existsSync(join('static', u)), u).toBe(true);
			}
		}
		expect(poolFor(404)[0].id).toBe('opus');
		expect(poolFor(429).some((e) => e.id === 'opus')).toBe(false);
		expect(pickErr(poolFor(404), 'grok')!.id).toBe('grok');
		expect(pickErr(poolFor(404), 'nope', () => 0)!.id).toBe('opus');
		expect(poolFor(418)).toEqual([]);
		expect(pickErr([])).toBeNull();
	});
});
