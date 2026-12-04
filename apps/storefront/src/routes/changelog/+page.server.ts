import { loadHero } from '#lib/server/hero-load.js';
import type { PageServerLoad } from './$types';

// Same hero as every other page that has one. The entries are static data
// imported by the page itself.
export const load: PageServerLoad = ({ url }) => loadHero(url);
