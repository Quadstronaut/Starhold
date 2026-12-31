<script lang="ts">
	// DysonSphere "notify me" form: email only, posts to /api/dysonsphere (Q48/Q66).
	import { onMount } from 'svelte';
	import { formNotices } from '#lib/content/copy.js';
	import FormNotice from './FormNotice.svelte';

	let email = $state('');
	let website = $state(''); // honeypot — humans never fill it
	let status = $state<'idle' | 'busy' | 'sent' | 'error'>('idle');
	let errorMsg = $state('');
	// The server sends the button disabled: without the page script a press would drop the typed text.
	let ready = $state(false);
	onMount(() => {
		ready = true;
	});

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		status = 'busy';
		errorMsg = '';
		try {
			const res = await fetch('/api/dysonsphere', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ email, website })
			});
			if (!res.ok) {
				const body = await res.json().catch(() => null);
				throw new Error(body?.message ?? `could not send that (${res.status})`);
			}
			status = 'sent';
		} catch (err) {
			status = 'error';
			errorMsg = err instanceof Error ? err.message : 'could not send that';
		}
	}
</script>

{#if status === 'sent'}
	<p class="card sent">Got it. I will email <strong>{email}</strong> once, when DysonSphere opens.</p>
{:else}
	<form onsubmit={submit}>
		<label>
			<span class="eyebrow">Email</span>
			<input type="email" bind:value={email} required maxlength="254" autocomplete="email" />
		</label>
		<input class="hp" type="text" bind:value={website} name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
		<button class="btn btn-primary" disabled={!ready || status === 'busy'}>
			{status === 'busy' ? 'Sending…' : formNotices.dysonsphere.cta}
		</button>
		{#if status === 'error'}<p class="err">{errorMsg}</p>{/if}
	</form>
	<noscript><p>JavaScript is off, so this form cannot send. Write to <a href="mailto:hello@starhold.dev">hello@starhold.dev</a> instead.</p></noscript>
{/if}
<FormNotice lines={[formNotices.dysonsphere.notice]} />

<style>
	form {
		display: grid;
		gap: var(--sp-4);
		max-width: 520px;
		margin-top: var(--sp-5);
	}
	label {
		display: grid;
		gap: var(--sp-1);
	}
	.hp {
		position: absolute;
		left: -9999px;
	}
	.btn {
		justify-self: start;
	}
	.sent {
		max-width: 520px;
	}
</style>
