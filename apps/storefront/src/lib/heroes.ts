// STAR-166 hero pool (operator decision 2026-10-24): the storefront hero shows one
// entry of brand/heroes/dev at random. The pool comes from hero-pool.json, a copy of
// brand/heroes/dev/manifest.json written by `node brand/check-drift.mjs --write`
// (the web variants it names are copied to static/heroes/dev/). Same selection rule
// as the fleet's /heroes/hero-pool.js: ?hero=<id> forces an entry, otherwise random.
import manifest from './hero-pool.json';
import peridotManifest from './hero-pool-peridot.json';
import dysonsphereManifest from './hero-pool-dysonsphere.json';
import shushManifest from './hero-pool-shush.json';

export type HeroEntry = {
	id: string;
	kind: 'raster' | 'svg';
	width: number;
	height: number;
	/** Built widths of a raster entry, smallest first (absent for SVG). */
	widths?: number[];
};

export const HERO_BASE = '/heroes/dev/';
export const HERO_SIZES = '(min-width: 900px) 50vw, 100vw';

type RawEntry = { id: string; kind: string; width: number; height: number; widths?: number[] };
const toPool = (m: { entries: RawEntry[] }): HeroEntry[] =>
	m.entries.map((e) => ({
		id: e.id,
		kind: e.kind as HeroEntry['kind'],
		width: e.width,
		height: e.height,
		...(e.widths ? { widths: e.widths } : {})
	}));

export const heroPool: HeroEntry[] = toPool(manifest);

/** One pool per page family. 'dev' is the home page and the inner pages; the rest are product pages. */
export type HeroPoolName = 'dev' | 'peridot' | 'dysonsphere' | 'shush';
export const HERO_POOLS: Record<HeroPoolName, HeroEntry[]> = {
	dev: heroPool,
	peridot: toPool(peridotManifest),
	dysonsphere: toPool(dysonsphereManifest),
	shush: toPool(shushManifest)
};
/** Static URL prefix of a pool's files. */
export const heroBase = (pool: HeroPoolName = 'dev'): string => `/heroes/${pool}/`;

/** The forced entry when `forced` names one in the pool, else a random one. `rnd` is in [0, 1). */
export function pickHero(pool: HeroEntry[], forced: string | null = null, rnd: () => number = Math.random): HeroEntry {
	if (!pool.length) throw new Error('empty hero pool');
	return pool.find((e) => e.id === forced) ?? pool[Math.min(pool.length - 1, Math.floor(rnd() * pool.length))];
}

/** `srcset` for one format of a raster entry. */
export function heroSrcset(e: HeroEntry, fmt: 'avif' | 'webp', base: string = HERO_BASE): string {
	return (e.widths ?? []).map((w) => `${base}${e.id}-${w}.${fmt} ${w}w`).join(', ');
}

/** The plain <img> fallback src: the largest WebP. */
export function heroFallbackSrc(e: HeroEntry, base: string = HERO_BASE): string {
	return `${base}${e.id}-${(e.widths ?? []).at(-1)}.webp`;
}
