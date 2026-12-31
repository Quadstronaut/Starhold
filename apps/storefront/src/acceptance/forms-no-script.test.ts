// STAR-331 (FR-CON-13): a form that needs the page script says so, and cannot be pressed before it.
import { describe, it, expect } from 'vitest';
import { render } from 'svelte/server';
import IntakeForm from '../lib/components/IntakeForm.svelte';
import DysonsphereForm from '../lib/components/DysonsphereForm.svelte';
import { read } from './_helpers';

const LINE =
	'<noscript><p>JavaScript is off, so this form cannot send. Write to <a href="mailto:hello@starhold.dev">hello@starhold.dev</a> instead.</p></noscript>';

const forms = [
	['IntakeForm', () => render(IntakeForm, { props: { kind: 'contact' } }).body],
	['DysonsphereForm', () => render(DysonsphereForm, { props: {} }).body]
] as const;

describe.each(forms)('%s', (name, html) => {
	const body = html().replace(/<!--[\s\S]*?-->/g, '');

	it('is served with its button disabled', () => {
		const buttons = body.match(/<button\b[^>]*>/g)!;
		expect(buttons).toHaveLength(1);
		expect(buttons[0]).toMatch(/\sdisabled(=""|[\s>])/);
	});

	it('enables the button once the page script is ready', () => {
		const source = read(`src/lib/components/${name}.svelte`);
		expect(source).toMatch(/onMount\(\(\) => \{\s*ready = true;/);
		expect(source).toContain("disabled={!ready || status === 'busy'}");
	});

	it('says under the form what to do with JavaScript off', () => {
		expect(body).toContain(LINE);
		expect(body.indexOf(LINE)).toBeGreaterThan(body.indexOf('</form>'));
	});
});
