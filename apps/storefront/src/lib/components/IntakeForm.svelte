<script lang="ts">
	import { onMount } from 'svelte';

	type Choice = { id: string; label: string };
	let {
		kind,
		cta = 'Send',
		products = [],
		productLabel = 'Service',
		product: initialProduct = ''
	}: {
		kind: 'contact' | 'invite';
		cta?: string;
		/** Optional service picker (the invite form). Empty list = no picker. */
		products?: Choice[];
		productLabel?: string;
		/** Preselected product id; the page validates it against `products`. */
		product?: string;
	} = $props();

	// svelte-ignore state_referenced_locally
	let product = $state(initialProduct || products[0]?.id || '');
	const maxMessage = 4000; // the server's limit

	let name = $state('');
	let email = $state('');
	let message = $state('');
	let website = $state(''); // honeypot — visually hidden, humans never fill it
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
			const res = await fetch('/api/intake', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					kind,
					name,
					email,
					message,
					product, // id from our own list; stored as its own column, not in the text
					website
				})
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
	<p class="card sent">Got it. I'll reply to <strong>{email}</strong>.</p>
{:else}
	<form onsubmit={submit}>
		<label>
			<span class="eyebrow">Name</span>
			<input bind:value={name} maxlength="100" autocomplete="name" />
		</label>
		<label>
			<span class="eyebrow">Email</span>
			<input type="email" bind:value={email} required autocomplete="email" />
		</label>
		{#if products.length}
			<label>
				<span class="eyebrow">{productLabel}</span>
				<select name="product" bind:value={product}>
					{#each products as p (p.id)}
						<option value={p.id}>{p.label}</option>
					{/each}
				</select>
			</label>
		{/if}
		<label>
			<span class="eyebrow">Message</span>
			<textarea bind:value={message} required minlength="10" maxlength={maxMessage} rows="6"></textarea>
		</label>
		<input
			class="hp"
			type="text"
			bind:value={website}
			name="website"
			tabindex="-1"
			autocomplete="off"
			aria-hidden="true"
		/>
		<button class="btn btn-primary" disabled={!ready || status === 'busy'}>
			{status === 'busy' ? 'Sending…' : cta}
		</button>
		{#if status === 'error'}<p class="err">{errorMsg}</p>{/if}
	</form>
	<noscript><p>JavaScript is off, so this form cannot send. Write to <a href="mailto:hello@starhold.dev">hello@starhold.dev</a> instead.</p></noscript>
{/if}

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
