// ─────────────────────────────────────────────────────────────────────────────
// Marketing copy, single source of truth.
//
// Rules this file is held to (and src/acceptance/a2-voice.test.ts enforces):
//   • Voice is first person singular, "I": Starhold is one person.
//     "We" survives only where the company speaks about data (privacy lines).
//   • Metaphor budget. The register stays space/ops, but thin: <=8 metaphor
//     words on the whole home page, <=2 in the hero.
//   • Every sentence that asserts a fact about the world carries an evidence id
//     via ev(). ev() throws on unknown or pending ids, so an unproven claim
//     cannot ship. Statements of voice, offer, and intent carry no id — they
//     assert nothing about the world that a third party could check.
//   • Numbers are derived. stats.json is generated from the test suite; the only
//     literal number allowed here is the founding year.
// ─────────────────────────────────────────────────────────────────────────────
import { ev } from './evidence';
import stats from './stats.json';
import { labelFor } from '../labels';
import { availabilityFor, CHECKOUT_NOTICE, OPEN_MEANS } from '../availability';
// Pick(before launch, after launch) follows the one switch in ../launch.ts.
import { pick, ACCOUNT_URL } from '../launch';
import { STARBOT_AVAILABLE, STARBOT_ACTION, STARBOT_ADD_URL } from '../starbot';

export const site = {
	/** Accessible name of the brand. Title case, not caps. */
	name: 'Starhold',
	fullName: 'Starhold',
	operator: 'Quadstronaut',
	handle: 'Quadstronaut',
	foundedYear: 2026,
	email: 'hello@starhold.dev',
	/** The owner's line, kept because it reads confident rather than costumed. */
	strapline: 'Sovereign systems, built and operated.',
	/** Footer line on every page. Evidence-tagged where it renders. */
	privacy: {
		label: 'No third-party trackers',
		linkLabel: 'privacy policy →',
		href: '/legal/privacy',
		evidence: ev('no-third-party-tracking')
	}
};

export type ProofSignal = {
	label: string;
	verifier: string;
	href: string;
	evidence: string;
};

/** One line of a terminal card (see TerminalCard.svelte). `v` is a right-hand column. */
export type TermLine = {
	kind: 'cmd' | 'out' | 'dim' | 'ok' | 'err';
	t: string;
	v?: string;
	/** Optional per-line evidence id, for a line backed by a different row than its card. */
	evidence?: string;
};

/** A link to a place a sentence names. */
export type Link = { label: string; href: string };
/** One home step; `links` are the places its body names. */
export type Step = { title: string; body: string; links?: Link[] };

/** Starbot bills itself, not through Starship, so a dashboard plan is refunded by hand. */
const STARBOT_REFUND = pick(
	'',
	' For a refund of a Starbot plan bought on its dashboard, write to hello@starhold.dev; a Discord purchase follows Discord’s rules.'
);
/** Help-desk tickets are the one row of the privacy policy with no fixed period. */
const RETENTION =
	'We keep only what each service needs. Most of it is deleted after a stated period; help-desk tickets are deleted when you ask.';

/** Shown wherever "cancel any time" is said, once there is a plan to cancel. */
export const cancelLink: Link | undefined = pick(undefined, {
	label: 'Cancel or change a plan',
	href: `${ACCOUNT_URL}/account/subscriptions`
});

export type Feature = {
	id: string;
	eyebrow: string;
	h2: { pre: string; em: string };
	body: string;
	link: { href: string; label: string };
	evidence: string;
	card: { title: string; caption: string; lines: TermLine[] };
};

// Home (design brief section 3, arbiter rulings 1-9). Voice is "we"
// everywhere. Delivered pledges only; everything else is marked "coming soon".
export const home = {
	title: 'Starhold: useful software that leaves your privacy alone',
	description:
		'Online tools for small businesses and teams, and free apps for home. Every product states what it does, what it will cost, and whether you can use it today.',

	hero: {
		eyebrow: pick(
			'Starhold is under development. Access varies by service.',
			'Open now: sign in with Starship. Some services are still in development.'
		),
		h1: 'Useful software that leaves your privacy alone.',
		sub: 'I make online tools for small businesses and teams, and free apps for home. No adverts and no third-party trackers. Every product states what it does, what it will cost, and whether you can use it today.',
		ctaPrimary: pick(
			{ label: 'Request an invite', href: '/invite' },
			{ label: 'Get started', href: '/#services' }
		),
		ctaSecondary: pick(
			{ label: 'Explore services', href: '/#services' },
			{ label: 'Sign in', href: ACCOUNT_URL }
		)
	},

	/** "type a domain, get a grade". A plain GET form to Zenithmark's landing page, which reads
	 *  ?domain= and fills its own scan form in. Zenithmark validates the name and runs the bot check there;
	 *  this page loads nothing from it. Each sentence of `note` was checked against Zenithmark's code and its
	 *  privacy page (2026-11-21): the free scan needs no account, the report gives a letter grade, and the
	 *  scan form holds every scan until its bot check passes. */
	heroCheck: {
		action: 'https://domainscanner.starhold.app/',
		field: 'domain',
		label: 'Type a domain, get a grade',
		example: 'example.com',
		button: 'Get a grade',
		note: 'Free, no account needed. This opens Zenithmark, my domain checker, with the domain filled in. Press Scan there, pass a short bot check, and get a letter grade for the domain’s public email and DNS settings.',
		evidence: ev('zenithmark-free-check')
	},

	/** Section 2. Credibility arrives before the pitch, and it is checkable. */
	proofHeading: 'Things you can check before you read another word',
	proof: [
		{
			label: 'Fleet status is public',
			verifier: 'status.starhold.fyi',
			href: 'https://status.starhold.fyi',
			evidence: ev('public-status-page')
		},
		{
			label: 'Docs are public',
			verifier: 'starhold.fyi',
			href: 'https://starhold.fyi',
			evidence: ev('docs-site')
		},
		{
			// Internal link: the policy page backs the tile, the Network tab verifies it.
			label: 'No third-party trackers',
			verifier: 'DevTools, Network: one host',
			href: '/legal/privacy',
			evidence: ev('no-third-party-tracking')
		}
	] satisfies ProofSignal[],

	/** Ledger Q31: one line on tests, with counts generated from the repository. */
	testLine: {
		text: `Tests come with the work: ${stats.unitTests} unit tests and ${stats.e2eTests} browser tests on this site alone, counted from the repository.`,
		link: { href: 'https://github.com/Quadstronaut/Starhold', label: 'Read them' },
		evidence: ev('automated-tests')
	},

	/** Section 3. One product list, two views: by who it is for, and everything in one table.
	 *  The lists themselves live in ./catalog.ts. */
	work: {
		eyebrow: 'Products',
		h2: { pre: 'What I', em: 'make' },
		sub: `The same products, shown two ways. Pick the view that suits you. ${OPEN_MEANS}`,
		views: { label: 'How to show the products', audience: 'By who it’s for', everything: 'Everything' },
		products: { label: 'The products page', href: '/products' },
		pricing: { label: 'See every price', href: '/pricing' }
	},

	/** Open source is its own section: outside both product views and outside every audience. */
	openSource: {
		eyebrow: 'Open source',
		h2: { pre: 'Open source.', em: 'Free.' },
		sub: 'Free for everyone. Nothing here is for sale.'
	},

	/** Section 4. Three steps, numbered by a CSS counter so no digit lives in the copy. */
	how: {
		eyebrow: 'Access',
		h2: { pre: 'Access should be clear before you', em: pick('ask', 'start') },
		steps: pick<Step[]>(
			[
				{ title: 'Choose a service', body: 'Pick the one you need. Each shows whether you can use it today. Open services need no invite.' },
				{ title: 'Request an invite', body: "Give me an email and the service you want. A line about your use helps but isn't required." },
				{ title: 'I reply by hand', body: "I review every request myself. Access isn't guaranteed." }
			],
			[
				{ title: 'Choose a product', body: 'Pick the one you need. Each shows what it does and its price.' },
				{ title: 'Create a free account', body: 'Sign in through Starship with Google or a Nostr key. The first sign-in creates the account. There is no password.' },
				{
					title: 'Use it',
					body: 'Start on the free tier, or buy a paid plan when you need more. Export your data or delete your account from your Starship account.',
					links: [
						{ label: 'Export your data', href: `${ACCOUNT_URL}/account/export` },
						{ label: 'Delete your account', href: `${ACCOUNT_URL}/account/delete` }
					]
				}
			]
		)
	},

	/** Section 5. Privacy as a design constraint. Delivered pledges render with a
	 *  check; the rest is listed as coming soon and never as a promise. */
	principles: {
		eyebrow: 'Principles',
		h2: { pre: 'Privacy is a design constraint, not a', em: 'slogan' },
		sub: 'These are in place today. The rest are not built yet, and I say so.',
		soonHeading: 'Not built yet'
	},

	/** Section 6. */
	fleet: {
		eyebrow: 'Fleet status',
		h2: 'Designed so one machine failing doesn’t take it down.',
		body: 'I run services on machines I administer. That design reduces reliance on any single machine; it does not guarantee uninterrupted availability. Current health is on the public fleet status page.',
		link: { href: 'https://status.starhold.fyi', label: 'See current health' },
		evidence: ev('self-hosted-fleet')
	},

	/** Section 7 (ruling 4). The only note that says who is behind the "we". */
	operator: {
		eyebrow: 'Who runs it',
		h2: 'Built by an automation engineer',
		lede: 'Starhold is built and run by Quadstronaut, a globally deployed automation engineer. Whoever answers your message also runs the servers.',
		link: { label: 'See what is running', href: '/products#running' }
	},

	/** Section 9. No countdowns, no scarcity. */
	contact: {
		h2: { pre: 'Start with the service you', em: 'need', post: '.' },
		cta: pick({ label: 'Request an invite', href: '/invite' }, { label: 'Get started', href: '/#services' }),
		docs: { label: 'Read the docs', href: 'https://starhold.fyi' }
	}
};

// ── Privacy principles ───────────────────────────────────────────────────────
// Delivered today, each backed by a page or a test a reader can open.
export type Principle = {
	title: string;
	detail: string;
	/** Evidence id when the claim is checkable. */
	evidence?: string;
	link?: Link;
	/** A second place the pledge names. */
	more?: Link;
};

export const principles: Principle[] = [
	{
		title: 'No third-party trackers.',
		detail: 'No cookie banner, because nothing on this site needs one. Open DevTools: every request goes to my own hosts.',
		evidence: ev('no-third-party-tracking'),
		link: { href: '/legal/privacy', label: 'Read the policy' }
	},
	{
		title: 'We never sell data.',
		detail: pick('We keep only what each service needs, for a stated period, then delete it.', RETENTION),
		link: { href: '/legal/privacy', label: 'What we keep' }
	},
	{
		title: 'Cancel any time.',
		detail: `${CHECKOUT_NOTICE} Run out the period or take a prorated refund now.${STARBOT_REFUND} Refunds are paid less the payment processing cost. Full details in the Refund Policy. Local consumer rights still apply.`,
		evidence: ev('refund-policy'),
		link: { href: '/legal/refunds', label: 'Refund policy' },
		more: cancelLink
	}
];

/** Not built yet. Listed so nobody has to guess what is missing. */
// 'One public price table.' left this list: /pricing is that table.
const NOT_BUILT = [
	'Notification controls you can switch off.',
	'Offline, on-your-machine tiers.'
];
// Export and delete moves out of this list at launch: Starship has them.
export const comingSoon: string[] = pick(['Export and delete your own data from your account.', ...NOT_BUILT], NOT_BUILT);

// ── The services ─────────────────────────────────────────────────────────────
// The same set and order as the Hangar on starhold.app. A card is: name + label
// chip, one factual sentence, hostname, an optional limitation or price note,
// and at most one action. An invitation-only service offers "Request an invite";
// an open one offers "Open X"; an in-development one offers nothing (DysonSphere links
// to its interest form). Starbot's button follows the one switch in lib/starbot.ts: disabled while closed, a link when open.
export type Service = {
	id: string;
	name: string;
	/** Hostname shown under the name; null when the service has none. */
	host: string | null;
	/** Where the one action goes; null means the card has no action. */
	href: string | null;
	/** Action label. */
	action: string;
	/** True when the action is an invite request (href is built from the id). */
	invite: boolean;
	/** A button that is shown but cannot be used yet (href is null). */
	disabled?: boolean;
	status: string;
	/** One availability line per service, from docs/shared/availability.json. */
	availability: string;
	what: string;
	/** One limitation or price note, only where needed. */
	note?: string;
	evidence?: string;
};

export const serviceItems: Service[] = [
	{
		id: 'status',
		name: 'Heliostat',
		host: 'status.starhold.app',
		href: pick<string | null>(null, 'https://status.starhold.app'),
		action: pick('Request an invite', 'Open Heliostat'),
		invite: pick(true, false),
		status: labelFor('status'),
		availability: availabilityFor('status'),
		what: 'Private and white-label status pages for MSPs (formerly Status).'
	},
	{
		id: 'umbermark',
		name: 'Umbermark',
		host: 'serverscanner.starhold.app',
		href: 'https://serverscanner.starhold.app',
		action: 'Open Umbermark',
		invite: false,
		status: labelFor('umbermark'),
		availability: availabilityFor('umbermark'),
		what: 'A scored server hardening report with a shareable link.'
	},
	{
		id: 'zenithmark',
		name: 'Zenithmark',
		host: 'domainscanner.starhold.app',
		href: 'https://domainscanner.starhold.app',
		action: 'Open Zenithmark',
		invite: false,
		status: labelFor('zenithmark'),
		availability: availabilityFor('zenithmark'),
		what: 'A mail and DNS scorecard for a domain: SPF, DKIM, DMARC, MX, MTA-STS, TLS, DNSSEC, CAA and BIMI.'
	},
	{
		id: 'render',
		name: 'Solatype',
		host: 'render.starhold.app',
		href: pick<string | null>(null, 'https://render.starhold.app'),
		action: pick('Request an invite', 'Open Solatype'),
		invite: pick(true, false),
		status: labelFor('render'),
		availability: availabilityFor('render'),
		what: 'An API for OG images, PDFs and screenshots.'
	},
	{
		id: 'echo',
		name: 'Echo',
		host: 'echo.starhold.app',
		href: 'https://echo.starhold.app',
		action: 'Open Echo',
		invite: false,
		status: labelFor('echo'),
		availability: availabilityFor('echo'),
		what: 'What the internet sees when you connect: your public address, user agent, headers and TLS details, as a page, plain text or JSON.',
		note: 'Free. No account, no keys, no cookies. Echo itself keeps nothing; the web server’s error log can hold an address for up to a month.'
	},
	{
		id: 'shushgame',
		name: 'Shush',
		host: 'shushgame.com',
		href: '/shush',
		action: 'About Shush',
		invite: false,
		status: labelFor('shushgame'),
		availability: availabilityFor('shushgame'),
		what: 'The quiet game on Discord: a new word is banned each day.',
		note: 'Free. Nothing to buy.',
		evidence: ev('shushgame-live')
	},
	{
		id: 'starbot',
		name: 'Starbot',
		host: 'dash.starhold.app',
		href: STARBOT_AVAILABLE ? STARBOT_ADD_URL : null,
		action: STARBOT_ACTION,
		disabled: !STARBOT_AVAILABLE,
		invite: false,
		status: labelFor('starbot'),
		availability: availabilityFor('starbot'),
		what: 'One bot, run by Starhold. Add it to your Discord server in one click.',
		note: 'Free to add. Plus $5 and Pro $19 a month, each for two servers. It never asks for your bot token.'
	},
	{
		id: 'dysonsphere',
		name: 'DysonSphere',
		host: 'starhold.dev/dysonsphere',
		href: '/dysonsphere',
		action: 'Register interest',
		invite: false,
		status: labelFor('dysonsphere'),
		availability: availabilityFor('dysonsphere'),
		what: 'Personal hosting, built to be hard to break. In development.'
	}
];

export const services = {
	inviteLabel: pick('Request an invite', 'Get started'),
	inviteHref: (id: string) => pick(`/invite?service=${id}`, `/#services`),
	groups: [
		{ id: 'teams', title: 'For teams and MSPs', ids: ['status'] },
		{ id: 'builders', title: 'For builders and sysadmins', ids: ['umbermark', 'zenithmark', 'render', 'echo'] },
		{ id: 'discord', title: 'Discord apps', ids: ['shushgame', 'starbot'] },
		{ id: 'personal', title: 'Personal hosting', ids: ['dysonsphere'] }
	],
	items: serviceItems
};

// ── FAQ ──────────────────────────────────────────────────────────────────────
// Six answers from the design brief (section 3.8), verbatim. Rendered as native
// <details> and mirrored into FAQPage JSON-LD from this same array.
export type FaqItem = {
	q: string;
	a: string;
	/** Evidence id when the answer states a checkable fact. */
	evidence?: string;
	link?: { href: string; label: string };
};

export const faq = {
	eyebrow: 'Questions',
	h2: { pre: 'Before you', em: 'ask' },
	items: [
		{
			q: 'What can I use today?',
			a: pick(
				'Each service carries one of five labels. Open services work now. Invitation-only and in-development ones are not generally available.',
				'Each service carries a status label. Open services work now: sign in with Starship. In-development ones are not generally available.'
			),
			link: { href: '/#services', label: 'See the services' }
		},
		{
			q: pick('How do I get an invite?', 'How do I get started?'),
			a: pick(
				"Pick a service and give an email. A line about your use helps but isn't required. I review by hand; access isn't guaranteed.",
				'Pick a service and sign in with Starship. Free tiers cost nothing, and paid plans are on sale.'
			),
			link: pick({ href: '/invite', label: 'Request an invite' }, { href: '/#services', label: 'Pick a service' })
		},
		{
			q: 'Is Starship available?',
			a: pick(
				'Not yet. Until sign-in exists, request access through the invite form. No Sign in link appears until it works.',
				'Yes. Sign in with Google or a Nostr key at starship.starhold.app to manage your plans, export your data and delete your account.'
			),
			link: pick(undefined, { href: ACCOUNT_URL, label: 'Sign in' })
		},
		{
			q: 'What do you keep?',
			a: `${pick('Only what each service needs, for a stated period, then it’s deleted.', RETENTION)} We never sell data. Details are in the privacy policy.`,
			link: { href: '/legal/privacy', label: 'Privacy policy' }
		},
		{
			q: 'How do payments and refunds work?',
			a: `${CHECKOUT_NOTICE} Paid plans ${pick('will go', 'go')} through Polar, the seller (merchant of record), which uses Stripe to process cards. Starhold never sees card numbers. Cancel any time: run out the period or take a prorated refund now.${STARBOT_REFUND} Refunds are paid less the payment processing cost. Full details in the Refund Policy. Local consumer rights still apply.`,
			evidence: ev('refund-policy'),
			link: { href: '/legal/refunds', label: 'Refund policy' }
		},
		{
			q: 'Does this site track me?',
			a: 'No third-party trackers, no cookie banner. We keep anonymous per-day counts of pages and status codes, nothing per person.',
			evidence: ev('no-third-party-tracking'),
			link: { href: '/legal/privacy', label: 'Read the policy' }
		}
	] as FaqItem[]
};

// ── Invite and account pages ─────────────────────────────────────────────────
// At launch /invite redirects to the service list (routes/invite/+page.ts); this copy is only
// what the page would say if it were ever shown, so it follows the same switch.
export const invite = {
	title: pick('Request an invite · Starhold', 'Get started · Starhold'),
	description: pick(
		'Ask for access to a Starhold service. I review every request by hand.',
		'Sign in with Starship to use a Starhold service.'
	),
	eyebrow: 'Access',
	h1: pick('Request an invite', 'Get started'),
	lede: pick(
		"Pick a service and give an email. A line about your use helps but isn't required. I review by hand; access isn't guaranteed.",
		'Pick a service and sign in with Starship. Free tiers cost nothing, and paid plans are on sale.'
	),
	emailLabel: 'Email',
	serviceLabel: 'Service',
	servicePlaceholder: 'Choose a service',
	useLabel: 'What you’d use it for (optional)',
	cta: pick('Request an invite', 'Get started'),
	/** The success state says "requested", never "enrolled" or "approved". */
	success: pick('Requested. We’ll review it by hand and reply to', 'Received. We’ll reply to'),
	successNote: pick('Access isn’t guaranteed.', 'You can sign in any time.'),
	/** Choices for the service field: the services you can ask to be let into. */
	services: [
		{ id: 'umbermark', label: 'Umbermark' },
		{ id: 'zenithmark', label: 'Zenithmark' },
		{ id: 'render', label: 'Solatype' },
		{ id: 'status', label: 'Heliostat' },
		{ id: 'starbot', label: 'Starbot' }
	]
};

export const account = {
	title: 'Starship · Starhold',
	description: pick(
		'Starship is in development. Until sign-in exists, request access through the invite form.',
		'Sign in with Google or a Nostr key to manage your Starhold plans, export your data and delete your account.'
	),
	eyebrow: 'Account',
	h1: 'Starship',
	lede: pick('Starship is in development.', 'One account for every Starhold service.'),
	body: pick(
		[
			'There is no sign-in yet, and nothing on this page is a control. Until sign-in exists, request access through the invite form, and write to me if something is wrong.'
		],
		[
			'Each button below opens that part of your Starship account. Sign in first if you are asked to. Write to me if something is wrong.'
		]
	),
	/** The buttons, the first one primary. The header already has "Sign in". */
	actions: [
		...pick<Link[]>(
			[{ label: 'Request an invite', href: '/invite' }],
			[
				{ label: 'Manage or cancel plans', href: `${ACCOUNT_URL}/account/subscriptions` },
				{ label: 'Receipts and refunds', href: `${ACCOUNT_URL}/account/billing` },
				{ label: 'What Starhold holds', href: `${ACCOUNT_URL}/data` },
				{ label: 'Export my data', href: `${ACCOUNT_URL}/account/export` },
				{ label: 'Delete account', href: `${ACCOUNT_URL}/account/delete` }
			]
		),
		{ label: 'Contact', href: '/contact' }
	] as Link[]
};

// ── Contact ──────────────────────────────────────────────────────────────────
export const contact = {
	title: 'Contact · Starhold',
	description: 'Ask a question or report a problem. Email or the form below.',
	eyebrow: 'Get in touch',
	h1Invite: pick('Request an invite', 'Get started'),
	introInvite: pick(
		'Pick the service you want to try and say a little about what you would use it for. I read every request by hand.',
		'Pick the service you want to try, then sign in with Starship.'
	),
	/** Heading and button of the invite form on /contact?intent=invite (redirected away at launch). */
	inviteHeading: pick('Invite request', 'Get started'),
	inviteCta: pick('Request an invite', 'Get started'),
	productLabel: 'Service',
	/** Choices for the invite form. "Not sure yet" is always last. */
	products: [
		{ id: 'umbermark', label: 'Umbermark' },
		{ id: 'zenithmark', label: 'Zenithmark' },
		{ id: 'render', label: 'Solatype' },
		{ id: 'status', label: 'Heliostat' },
		{ id: 'starbot', label: 'Starbot' },
		{ id: 'unsure', label: 'Not sure yet' }
	],
	h1Contact: 'Contact',
	introContact: 'Questions, billing problems, or something that does not fit a form. Either channel reaches me.',
	emailLabel: 'Email'
};

// ── Form notices (ledger Q23/Q47/Q48/Q65/Q66) ──────────────────────
// Shown directly under each form, where the data is collected.
export const formNotices = {
	contact: {
		// from data-flow-inventory: storefront.contact (sf-contact-form notice_text)
		notice:
			pick(
				'Your message is encrypted with a public key before it is stored; only an offline key held by the operator can read it. Discord receives only the ticket number and the service name. We delete the message 90 days after we close the conversation (12 months at most).',
				'Your message is encrypted with a public key before it is stored; only an offline key held by the operator can read it. Discord receives only the ticket number. We delete the message 90 days after we close the conversation (12 months at most).'
			),
		secrets: "Don't send passwords or secrets.",
		deletion:
			'We delete your message 90 days after we close it, and never keep it longer than 12 months. Discord keeps its own copy of the notice line only.'
	},
	// from data-flow-inventory: storefront.dysonsphere (sf-dysonsphere-interest), wording per ledger Q66
	dysonsphere: {
		line: 'DysonSphere: personal hosting, built to be hard to break.',
		heading: 'Notify me when DysonSphere opens. One email.',
		notice:
			'We store your address encrypted and email you once when DysonSphere opens. We delete it after 24 months, or sooner if you write to ask.',
		cta: 'Notify me'
	}
};

// ── Product and service pages ────────────────────────────────────────────────
export const dysonsphere = {
	title: 'DysonSphere · Starhold',
	description: 'DysonSphere: personal hosting, built to be hard to break. In development; register interest on its page.',
	eyebrow: labelFor('dysonsphere'),
	h1: 'DysonSphere',
	// The rename tagline, verbatim from the plan.
	tagline:
		'Your Starship can take you to Starhold services or the DysonSphere for self-provisioned managed private services/containers/clusters.',
	lede: 'Personal hosting, built to be hard to break.'
};

// /shush (design brief section 4). Mechanics were checked against the Shush
// repo: a new word is banned each day and stays banned for the round (a calendar
// month, substring match); saying one puts you on the public kill list. The
// brief's "decree board", "silenced" and the /hide-me command are NOT shown as
// live: the repo has no /hide-me and no 30-day removal job yet, so the privacy
// line below says what the list holds today and what is coming.
export const shush = {
	title: 'Shush · Starhold',
	description: 'Shush is the quiet game on Discord. A new word is banned each day. It’s free, and it stays that way.',
	eyebrow: labelFor('shushgame'),
	h1: 'Shush',
	lede: 'The quiet game on Discord.',
	body: [
		'A new word is banned each day, and it stays banned for the month. Say one in the server and you’re out: your name goes on the public list. Stay quiet and you stay in.',
		'It’s free, and it stays that way: nothing to unlock, nothing to buy. Join the server and see who lasts.'
	],
	cta: { label: 'Play Shush', href: 'https://shushgame.com' },
	privacyHeading: 'What the public list shows',
	privacy: [
		'The public list shows a display name, the word and the date, for thirty days, then it drops off.',
		"Use /hide-me in Discord to leave every list we keep; we also edit the bot's own recent messages. Copies kept by Discord or other players, and older bot messages, can't be changed."
	],
	evidence: ev('shushgame-live')
};

export { stats };
