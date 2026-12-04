// The drawn (opus) entry of each product pool, inlined into the page so it stays one request
// and takes no third-party or extra same-origin fetch. The files are the ones served at
// /heroes/<pool>/opus.svg (written by `node brand/check-drift.mjs --write`).
import type { HeroPoolName } from './heroes';

const files = import.meta.glob<string>('/static/heroes/*/opus.svg', { eager: true, query: '?raw', import: 'default' });

/** Inline-ready markup for a pool's opus drawing, or '' when the pool has none. */
export function opusSvg(pool: HeroPoolName): string {
	const raw = files[`/static/heroes/${pool}/opus.svg`];
	if (!raw) return '';
	return raw
		.replace(/<\?xml[\s\S]*?\?>/g, '') // XML declaration is illegal inside HTML
		.replace(/<!--[\s\S]*?-->/g, '') // drop authoring comments
		.replace(/<svg\b([^>]*)>/, (_m, attrs: string) => {
			const kept = attrs.replace(/\s(width|height|preserveAspectRatio)="[^"]*"/g, '');
			return `<svg${kept} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">`;
		})
		.trim();
}
