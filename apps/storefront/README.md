# Starhold storefront

The SvelteKit app behind [starhold.dev](https://starhold.dev): home and audience pages, pricing, the Products page,
changelog, contact form and the legal pages.

## Run it

Needs Node 22.

```sh
cd apps/storefront
npm ci
npm run dev      # http://localhost:5173
npm test         # unit tests (vitest)
npm run check    # type check
npm run build && npm run preview
```

The contact, invite and interest forms answer 503 unless `CONTACT_AGE_RECIPIENT` (an age **public** key) is set.

## Things to know before editing

| What | Where |
|---|---|
| Launch wording switch | `src/lib/launch.ts` (`LAUNCHED`) |
| Starbot open or closed | `src/lib/starbot.ts` (`STARBOT_AVAILABLE`) |
| Product catalog, published at `/products.json` | `static/products.json` |
| Changelog entries | `src/lib/content/changelog.ts` |
| Legal text | `src/lib/legal/`. Hash-pinned: change it only with the owner's approval |

This folder is published in a public mirror. Put no host names, addresses or account names in it.
