<script lang="ts">
	import type { Snippet } from 'svelte';
	import { opusSvg } from '#lib/hero-svg.js';
	import { HERO_POOLS, heroBase, heroFallbackSrc, heroSrcset, HERO_SIZES, type HeroPoolName } from '#lib/heroes.js';

	// Hero art for a product page. Same pattern as PageHero (home): one entry of the
	// product's pool, picked on the server per load (lib/server/hero-load.ts) and passed
	// in as `pick`; ?hero=<id> forces one. The page's own words go in `children`
	// untouched. The art is decoration: a faint band behind the words on phones, the
	// right half beside them on desktop, absolutely positioned so it cannot shift layout.
	let { pool, pick, tall = false, children }: { pool: HeroPoolName; pick: string; tall?: boolean; children: Snippet } = $props();

	const entries = $derived(HERO_POOLS[pool]);
	const hero = $derived(entries.find((e) => e.id === pick) ?? entries[0]);
	const base = $derived(heroBase(pool));
	const svg = $derived(opusSvg(pool));
	const poolAttr = $derived(JSON.stringify(entries));
</script>

<div class="product-hero" class:tall>
	<div class="hero-art" aria-hidden="true" data-hero-pool={poolAttr} data-hero-base={base} data-hero-sizes={HERO_SIZES} data-hero-pick={hero.id}>
		{#if hero.kind === 'svg'}
			{@html svg}
		{:else}
			<picture>
				<source type="image/avif" srcset={heroSrcset(hero, 'avif', base)} sizes={HERO_SIZES} />
				<source type="image/webp" srcset={heroSrcset(hero, 'webp', base)} sizes={HERO_SIZES} />
				<img class="hero-raster" src={heroFallbackSrc(hero, base)} width={hero.width} height={hero.height} alt="" decoding="async" fetchpriority="high" />
			</picture>
		{/if}
	</div>
	<div class="product-hero-copy">{@render children()}</div>
</div>

<style>
	.product-hero {
		position: relative;
		overflow: hidden; /* art may bleed past the edge; never scroll sideways */
	}
	.product-hero-copy {
		position: relative; /* paints above the art */
	}
	.hero-art {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 240px;
		opacity: 0.2;
		pointer-events: none;
	}
	.hero-art picture,
	.hero-raster {
		display: block;
		width: 100%;
		height: 100%;
	}
	.hero-art :global(svg),
	.hero-raster {
		display: block;
		width: 100%;
		height: 100%;
	}
	.hero-art :global(svg) {
		mask-image: linear-gradient(to right, transparent, black 22%, black 86%, transparent), linear-gradient(to bottom, transparent, black 16%, black 84%, transparent);
		mask-composite: intersect;
	}
	.hero-raster {
		object-fit: cover;
		object-position: 60% 50%;
		mask-image: linear-gradient(to right, transparent, black 22%, black 86%, transparent), linear-gradient(to bottom, transparent, black 16%, black 84%, transparent);
		mask-composite: intersect;
	}
	@media (min-width: 900px) {
		/* Copy keeps at most 54% of the content box; the art starts one gutter right of it. */
		.product-hero:not(.tall) .product-hero-copy :global(.section > *) {
			max-width: 54%;
		}
		.hero-art {
			bottom: 0;
			height: auto;
			left: calc(max(0px, (100% - var(--page)) / 2) + var(--sp-5) + (min(100%, var(--page)) - 2 * var(--sp-5)) * 0.54 + var(--sp-5));
			right: calc(-1 * var(--sp-9));
			opacity: 1;
		}
		/* Long prose page (Peridot): the text column keeps its width and sits centred, the art
		   starts past it and covers the opening, not the whole page. */
		.tall .hero-art {
			bottom: auto;
			height: 20rem;
			left: calc((100% + 820px) / 2 + var(--sp-5));
			right: 0; /* the strip beside the text is narrow: fit the whole drawing in it, never crop the subject */
		}
		.tall .hero-art::before {
			right: var(--sp-5); /* no bleed past the edge here, so the frame closes inside the box */
		}
		.tall .hero-raster {
			object-fit: contain;
			object-position: right top;
		}
	}
	@media (min-width: 900px) and (max-width: 1199px) {
		/* No room beside the centred text column: no art (it would be a sliver). */
		.tall .hero-art {
			display: none;
		}
	}
</style>
