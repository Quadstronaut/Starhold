// starhold.app live chips (spec §4.4). Reads the fleet page's status.json (Heliostat) at STATUS_URL. That name is
// answered by whichever machine is up (local instance, the peer, or a static page that is not JSON and so reads
// Unknown), it is a public page with CORS *, and it answers 200 before and after the two-machine cutover. The legacy
// Gatus array shape is still accepted.
// Rules: "Up" only when the latest result passed AND is fresh; anything missing,
// failed to load or stale reads "Unknown", never green. No storage, no cookies.

const STATUS_URL = 'https://status.starhold.fyi/fleet/fleet/status.json';

// Tile → Gatus key. Only services with a Gatus monitor get a chip; the rest
// (Zenithmark, Solatype, Heliostat, Starbot, DysonSphere) show their state tag alone until
// deploy/gatus.yaml watches them. Store/Docs/Fleet status live in the fleet nav.
// Gatus display names are now product names, so the keys changed (products_umbermark, products_shush).
// New keys win; the old ones are a fallback until the new Gatus config is deployed; drop them after that.
const KEYS = {
	shushgame: ['products_shush', 'products_shushgame-com'],
	umbermark: ['products_umbermark', 'products_umbermark-starhold-app']
};

// Fleet status.json component name per tile, and its state → chip mapping. Server-side the page already turns a
// stale check into "unknown"; checker_silent_since means the checker itself is dead, so nothing may read Up.
const NAMES = { shushgame: 'Shush', umbermark: 'Umbermark' };
const DOWN_STATES = new Set(['degraded', 'partial_outage', 'major_outage']);

const OK_DELAY = 60e3;
const BACKOFF = [60e3, 120e3, 300e3];
const TIMEOUT = 10e3;
const MIN = 60e3;

let failures = 0;
let timer = 0;

const hhmm = (ts) => new Date(ts).toISOString().slice(11, 16) + ' UTC';

// Freshness (spec §3.4): fresh if within 3 × the median gap between results,
// the gap clamped to [3, 15] min. With fewer than 2 results there is no gap to
// measure (always the case here: the legacy array carries one result per endpoint), so
// the window is a flat 15 min = 3 × the slowest Gatus interval (300 s). Using
// 3 × the 15-min clamp instead would let a chip read "Up" for 45 min after the
// last check, which breaks the page's own "never Up without a recent check".
const SINGLE_WINDOW = 15 * MIN;
function fresh(results, now) {
	const last = results[results.length - 1];
	const times = results.map((r) => Date.parse(r.timestamp)).filter(Number.isFinite);
	let window = SINGLE_WINDOW;
	if (times.length >= 2) {
		const d = times.slice(1).map((t, i) => t - times[i]).sort((a, b) => a - b);
		window = 3 * Math.min(15 * MIN, Math.max(3 * MIN, d[Math.floor(d.length / 2)]));
	}
	const t = Date.parse(last.timestamp);
	return Number.isFinite(t) && now - t <= window;
}

function paint(tile, state, text, checked) {
	const chip = document.querySelector(`[data-chip="${tile}"]`);
	const when = document.querySelector(`[data-checked="${tile}"]`);
	if (!chip) return;
	if (chip.dataset.state !== state || chip.textContent !== text) {
		chip.dataset.state = state;
		chip.textContent = text;
	}
	// Tooltip for every Unknown state (m7); other states carry none.
	if (state === 'unknown' || state === 'stale') chip.title = 'Unknown: no recent check';
	else chip.removeAttribute('title');
	if (when) when.textContent = checked ? `checked ${checked}` : '';
}

function render(list) {
	const now = Date.now();
	const byKey = new Map(Array.isArray(list) ? list.map((e) => [e && e.key, e]) : []);
	for (const [tile, key] of Object.entries(KEYS)) {
		const found = key.map((k) => byKey.get(k)).find(Boolean);
		const results = found?.results;
		const last = Array.isArray(results) ? results[results.length - 1] : null;
		if (!last) {
			paint(tile, 'unknown', 'Unknown', '');
			continue;
		}
		const at = Date.parse(last.timestamp);
		const checked = Number.isFinite(at) ? hhmm(at) : '';
		if (!fresh(results, now)) paint(tile, 'stale', checked ? `Unknown (last check ${checked})` : 'Unknown', '');
		else if (last.success === true) paint(tile, 'ok', 'Up', checked);
		else paint(tile, 'down', 'Down', checked);
	}
}

function renderFleet(data) {
	const comps = new Map((Array.isArray(data.components) ? data.components : []).map((c) => [c && c.name, c]));
	const silent = !!data.checker_silent_since;
	for (const [tile, name] of Object.entries(NAMES)) {
		const st = comps.get(name)?.status;
		if (silent || !st) paint(tile, 'unknown', 'Unknown', '');
		else if (st === 'operational') paint(tile, 'ok', 'Up', '');
		else if (DOWN_STATES.has(st)) paint(tile, 'down', 'Down', '');
		else paint(tile, 'unknown', 'Unknown', '');
	}
}

const allUnknown = () => Object.keys(KEYS).forEach((t) => paint(t, 'unknown', 'Unknown', ''));

async function poll() {
	clearTimeout(timer);
	const ctl = new AbortController();
	const cut = setTimeout(() => ctl.abort(), TIMEOUT);
	try {
		const res = await fetch(STATUS_URL, { signal: ctl.signal, cache: 'no-store', credentials: 'omit' });
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		const data = await res.json();
		if (Array.isArray(data)) render(data);
		else if (data && Array.isArray(data.components)) renderFleet(data);
		else throw new Error('bad payload');
		failures = 0;
	} catch {
		allUnknown();
		failures++;
	} finally {
		clearTimeout(cut);
	}
	schedule();
}

function schedule() {
	clearTimeout(timer);
	if (document.visibilityState !== 'visible') return; // resumes on visibilitychange
	const delay = failures ? BACKOFF[Math.min(failures, BACKOFF.length) - 1] : OK_DELAY;
	timer = setTimeout(poll, delay);
}

document.addEventListener('visibilitychange', () => {
	if (document.visibilityState === 'visible') poll();
	else clearTimeout(timer);
});

// JS is on: replace the no-JS line with a pending chip, then load.
Object.keys(KEYS).forEach((t) => paint(t, 'pending', 'Checking…', ''));
poll();
