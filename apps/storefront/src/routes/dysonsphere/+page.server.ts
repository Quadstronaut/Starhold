import { loadHero } from '#lib/server/hero-load.js';
import type { PageServerLoad } from './$types';

// Hero art: one entry of this product's pool per load, picked on the server (see lib/server/hero-load.ts).
export const load: PageServerLoad = ({ url }) => loadHero(url, 'dysonsphere');
