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
	constructor(message: string, readonly originalError?: unknown) {
		super(message);
		this.name = 'ContactSubmitError';
	}
}

// POST the payload to the Vercel serverless function at /api/contact.
// The function validates the payload, inserts a row in Supabase, and
// (in later phases) fans the submission out to email + Notion.
//
// Errors are normalised into `ContactSubmitError` so the page can show
// its error UI without caring about which layer failed.
export async function submitContactForm(payload: ContactPayload): Promise<void> {
	let response: Response;
	try {
		response = await fetch('/api/contact', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(payload),
		});
	} catch (err) {
		// Network failure — DNS, offline, CORS preflight rejected, etc.
		throw new ContactSubmitError(
			"Couldn't reach the server. Check your connection and try again.",
			err,
		);
	}

	// Try to parse the body even on non-2xx — the server sends structured
	// error info we want to log. Don't throw if parse fails (e.g. 502
	// from infra with an HTML body) — fall back to a generic message.
	let body: unknown = null;
	try {
		body = await response.json();
	} catch {
		// ignore
	}

	if (response.ok) {
		return;
	}

	// Map server error codes to user-facing messages.
	const error =
		typeof body === 'object' && body !== null && 'error' in body
			? (body as { error?: string }).error
			: undefined;

	switch (error) {
		case 'validation':
			throw new ContactSubmitError(
				'Some fields look off. Double-check and try again.',
				body,
			);
		case 'rate_limit':
			throw new ContactSubmitError(
				"You've sent a few in a row — give it a minute and try again.",
				body,
			);
		case 'forbidden':
		case 'method_not_allowed':
			// Both indicate a client-side bug (wrong origin or wrong method)
			// rather than something the user can fix. Generic message.
			throw new ContactSubmitError(
				'Something went wrong on our end — try again in a moment, or email hello@humodev.com.',
				body,
			);
		default:
			throw new ContactSubmitError(
				'Something went wrong on our end — try again in a moment, or email hello@humodev.com.',
				body,
			);
	}
}
