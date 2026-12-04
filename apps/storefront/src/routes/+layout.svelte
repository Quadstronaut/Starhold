<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import { shareMeta } from '#lib/share.js';
	let { children } = $props();
	// Share card for this route (src/lib/share.ts); hooks.server.ts adds og:title and og:description.
	const share = $derived(shareMeta(page.url.pathname));
</script>

<svelte:head>
	<!-- Mark set (brand/mark/): M2 held star at 16 px, the operator's PNG from 32 px up. -->
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="16x16" />
	<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32" />
	<link rel="icon" href="/favicon-48.png" type="image/png" sizes="48x48" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
	{#each share as m (m.property ?? m.name)}
		{#if m.property}<meta property={m.property} content={m.content} />{:else}<meta name={m.name} content={m.content} />{/if}
	{/each}
</svelte:head>

{#if page.error}
	<!-- Error pages are the shared Starhold set and bring their own main + footer -->
	<div class="err-shell">{@render children()}</div>
{:else}
	<Header />
	<!-- every page renders `main > section` children; the acceptance suite scopes
	     its structural assertions to exactly that shape -->
	<main>{@render children()}</main>
	<!-- No "Back the work" under /peridot. Peridot's only Patreon mention is the thank-you link on that page; an ask would break the owner's rule. -->
	<Footer showBackTheWork={!(page.url.pathname === '/peridot' || page.url.pathname.startsWith('/peridot/'))} />
{/if}

<style>
	.err-shell {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}
</style>
