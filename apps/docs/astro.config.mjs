import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// starhold.fyi: Starlight, reskinned onto the shared Starhold fleet design system
// (spec §2). Token copies under src/styles/fleet/ are written by
// `node brand/check-drift.mjs --write` and are never edited here.
// retired pages. Astro writes these as meta-refresh stubs; the real 301s
// live in deploy/Caddyfile.vps (starhold.fyi block), which is what visitors hit.
// The qnix sources are kept in git under _drafts/qnix (public name is now DysonSphere) and are not built.
export default defineConfig({
	site: 'https://starhold.fyi',
	redirects: {
		'/qnix': 'https://starhold.dev/dysonsphere',
		'/services/qnix': '/services/dysonsphere',
		'/qnix/architecture': 'https://starhold.dev/dysonsphere',
		'/qnix/build-chronicle': 'https://starhold.dev/dysonsphere',
		'/qnix/hosting': 'https://starhold.dev/dysonsphere',
		'/qnix/tenancy-security': 'https://starhold.dev/dysonsphere',
		'/bots/features': '/',
		'/bots/ordering': '/'
	},
	integrations: [
		starlight({
			title: 'Starhold docs',
			// Site-wide fallback for a page without its own description (the 404 page), so every page
			// has a description and og:description. Same words as the start page's description.
			description: 'Starhold documentation: how the services work, what they support today, and where their limits are.',
			favicon: '/favicon.svg',
			// Load order matters: tokens → fleet map → site accent → the Starlight map,
			// which pulls fleet-base.css and fyi.css into the sh.site cascade layer.
			customCss: [
				'./src/styles/fleet/fleet-tokens.css',
				'./src/styles/fleet/fleet-map.css',
				'./src/styles/fleet/accent.css',
				'./src/styles/starlight-map.css'
			],
			components: {
				ThemeProvider: './src/components/ThemeProvider.astro',
				ThemeSelect: './src/components/ThemeSelect.astro',
				SiteTitle: './src/components/SiteTitle.astro',
				Header: './src/components/Header.astro',
				Hero: './src/components/Hero.astro',
				Footer: './src/components/Footer.astro',
				Sidebar: './src/components/Sidebar.astro'
			},
			head: [
				// The one font file (B2). Preloaded because the header wordmark uses it on every page.
				{
					tag: 'link',
					attrs: { rel: 'preload', href: '/fonts/michroma-latin.woff2', as: 'font', type: 'font/woff2', crossorigin: '' }
				},
				// R2: the body face. Plex Mono is not preloaded (chips and code only).
				{
					tag: 'link',
					attrs: { rel: 'preload', href: '/fonts/ibm-plex-sans-latin.woff2', as: 'font', type: 'font/woff2', crossorigin: '' }
				},
				{ tag: 'meta', attrs: { name: 'color-scheme', content: 'dark' } },
				// mark set (brand/mark/): favicon.svg above is the 16 px M2; these are the operator's PNG.
				{ tag: 'link', attrs: { rel: 'icon', href: '/favicon-32.png', type: 'image/png', sizes: '32x32' } },
				{ tag: 'link', attrs: { rel: 'icon', href: '/favicon-48.png', type: 'image/png', sizes: '48x48' } },
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' } },
				// Share card for every page (brand/og/out/fyi.png, copied to public/og/ by check-drift --write).
				// Starlight already writes og:type, og:site_name, og:title, og:description, og:url and twitter:card.
				{ tag: 'meta', attrs: { property: 'og:image', content: 'https://starhold.fyi/og/fyi.png' } },
				{ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
				{ tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
				{ tag: 'meta', attrs: { property: 'og:image:alt', content: 'Starhold docs: privacy-first services, hosted and run for you.' } },
				{ tag: 'meta', attrs: { name: 'twitter:image', content: 'https://starhold.fyi/og/fyi.png' } },
				{ tag: 'meta', attrs: { name: 'twitter:image:alt', content: 'Starhold docs: privacy-first services, hosted and run for you.' } }
			],
			expressiveCode: {
				themes: ['github-dark'],
				styleOverrides: {
					borderColor: 'var(--border)',
					borderRadius: 'var(--radius-md)',
					codeBackground: 'var(--bg-raised)',
					frames: {
						editorTabBarBackground: 'var(--surface-2)',
						terminalTitlebarBackground: 'var(--surface-2)'
					}
				}
			},
			sidebar: [
				{ label: 'Start here', link: '/' },
				// one page per hosted service, state and privacy defaults first.
				{ label: 'Services', items: [{ autogenerate: { directory: 'services' } }] },
				// Starbot module guides, one page per module.
				{ label: 'Starbot', items: [{ autogenerate: { directory: 'starbot' } }] },
				{ label: 'Shush', items: [{ autogenerate: { directory: 'shushgame' } }] },
				{ label: 'Open Source', items: [{ autogenerate: { directory: 'open-source' } }] },
				// Q8: "Mission Log" renamed. Slugs unchanged.
				{ label: 'Build log', items: [{ autogenerate: { directory: 'log' } }] }
			]
		})
	]
});
