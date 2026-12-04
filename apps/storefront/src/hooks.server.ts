import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { redirectFor } from '#lib/redirects.js';
import { withShareText } from '#lib/share.js';

// Removed pages answer with a permanent 301 to the home page, so old links and
// search results do not 404. The map lives in src/lib/redirects.ts.
// Every page gets og:title and og:description copied from its own <title> and
// description (src/lib/share.ts); the root layout writes the rest of the share card.
// SvelteKit renders the whole head into one chunk; only the chunk holding </head> is touched.
export const handle: Handle = async ({ event, resolve }) => {
	const to = redirectFor(event.url.pathname);
	if (to) redirect(301, to);
	let headDone = false;
	return resolve(event, {
		transformPageChunk: ({ html }) => {
			if (headDone || !html.includes('</head>')) return html;
			headDone = true;
			return withShareText(html);
		}
	});
};
