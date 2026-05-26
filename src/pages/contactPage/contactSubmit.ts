// Single source of truth for the contact form's data contract and submission.
// When the backend lands, replace the body of `submitContactForm` with a real
// `fetch()` call — the page component does not need to change.

export type ContactProjectType =
	| 'web-dev'
	| 'branding'
	| 'product-design'
	| 'maas'
	| 'other';

export type ContactEngagement = 'full-equity' | 'hybrid' | 'retainer';

export interface ContactPayload {
	name: string;
	email: string;
	company: string; // empty string when not provided
	projectType: ContactProjectType;
	engagement: ContactEngagement;
	message: string;
	// Captured at submit time so we can correlate with analytics / replay sessions.
	submittedAt: string; // ISO timestamp
	source: string; // e.g. window.location.pathname when the form was opened from
}

export class ContactSubmitError extends Error {
	constructor(message: string, readonly cause?: unknown) {
		super(message);
		this.name = 'ContactSubmitError';
	}
}

// Stub implementation. Resolves successfully after a short delay so the
// loading state in the UI is observable during dev. Replace the body when
// the backend exists; the signature and error shape are the contract the
// page component relies on.
export async function submitContactForm(payload: ContactPayload): Promise<void> {
	// eslint-disable-next-line no-console
	console.info('[contact] submit payload', payload);

	await new Promise((resolve) => setTimeout(resolve, 600));

	// When wiring the real backend, throw `new ContactSubmitError(...)` on
	// failure so the form can show its error UI. Example:
	//
	//   const res = await fetch('/api/contact', { method: 'POST', body: ... });
	//   if (!res.ok) throw new ContactSubmitError('Server rejected the form');
}
