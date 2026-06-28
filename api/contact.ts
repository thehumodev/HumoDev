// Contact form submission endpoint.
//
// Implemented: method + origin guards, server-side validation, Supabase
// insert (Phase 2), Notion mirror (Phase 5). Spam protection (honeypot +
// rate limiting, Phase 3) and email notification (Resend, Phase 4) are
// still pending.
//
// Single-project Supabase setup — dev / preview / local submissions get
// tagged with `is_test = true` so production reports stay clean (and show
// up in Notion with the Test checkbox set, filterable out of views).

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { ContactProjectType } from '../src/pages/contactPage/contactSubmit';
import { mirrorToNotion } from './_notion.js';

// ---------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------

const PROJECT_TYPES: readonly ContactProjectType[] = ['web-dev', 'branding', 'mvp', 'other'];

// If the client-sent submittedAt drifts more than this from the server's
// clock, we clamp to server time instead of trusting the client. Five
// minutes covers any reasonable timezone / NTP skew.
const SUBMITTED_AT_TOLERANCE_MS = 5 * 60 * 1000;

// Basic, intentionally-lenient email check — full RFC 5321 is famously
// painful and the real check is "do they read the inbox". 320 chars is
// the RFC 5321 absolute max for the entire address.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ---------------------------------------------------------------------
// Supabase client (lazy, memoised across warm invocations)
// ---------------------------------------------------------------------

let cachedSupabase: SupabaseClient | null = null;

function getSupabase(): SupabaseClient {
	if (cachedSupabase) return cachedSupabase;

	const url = process.env.SUPABASE_URL;
	const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
	if (!url || !key) {
		// Crash hard rather than fall back to a noop — silent submission
		// loss is the worst possible failure mode for a contact form.
		throw new Error(
			'SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing — set them in Vercel env vars or .env.local',
		);
	}

	cachedSupabase = createClient(url, key, {
		auth: { persistSession: false, autoRefreshToken: false },
	});
	return cachedSupabase;
}

// ---------------------------------------------------------------------
// Origin guard
// ---------------------------------------------------------------------

function isOriginAllowed(origin: string | undefined): boolean {
	if (!origin) return false;

	let hostname: string;
	try {
		hostname = new URL(origin).hostname;
	} catch {
		return false;
	}

	// Any *.vercel.app preview gets through automatically — preview URLs
	// are random per-deploy and would be impossible to enumerate in a
	// static allow-list.
	if (hostname.endsWith('.vercel.app')) return true;

	const allowed = (process.env.ALLOWED_ORIGIN ?? '')
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);
	return allowed.includes(origin);
}

// Localhost or vercel.app → dev/preview submission, mark is_test = true
// so the row stays out of production reports and (later) doesn't trigger
// real email + Notion notifications.
function isTestOrigin(origin: string | undefined): boolean {
	if (!origin) return false;
	try {
		const url = new URL(origin);
		const h = url.hostname;
		return h === 'localhost' || h === '127.0.0.1' || h.endsWith('.vercel.app');
	} catch {
		return false;
	}
}

// ---------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------

interface NormalisedPayload {
	name: string;
	email: string;
	company: string | null;
	project_type: ContactProjectType;
	message: string;
	submitted_at: string; // ISO
	source_path: string;
}

type ValidationResult =
	| { ok: true; value: NormalisedPayload }
	| { ok: false; fields: Record<string, string> };

function isString(v: unknown): v is string {
	return typeof v === 'string';
}

function validate(body: unknown): ValidationResult {
	if (typeof body !== 'object' || body === null) {
		return { ok: false, fields: { _root: 'Body must be a JSON object' } };
	}
	const b = body as Record<string, unknown>;
	const fields: Record<string, string> = {};

	// name --------------------------------------------------------------
	let name = '';
	if (!isString(b.name)) {
		fields.name = 'Required';
	} else {
		name = b.name.trim();
		if (!name) fields.name = 'Required';
		else if (name.length > 200) fields.name = 'Too long (max 200 chars)';
	}

	// email -------------------------------------------------------------
	let email = '';
	if (!isString(b.email)) {
		fields.email = 'Required';
	} else {
		email = b.email.trim();
		if (!email) fields.email = 'Required';
		else if (email.length > 320) fields.email = 'Too long (max 320 chars)';
		else if (!EMAIL_RE.test(email)) fields.email = 'Invalid email';
	}

	// company (optional) ------------------------------------------------
	let company: string | null = null;
	if (b.company !== undefined && b.company !== null) {
		if (!isString(b.company)) {
			fields.company = 'Must be a string';
		} else {
			const trimmed = b.company.trim();
			if (trimmed.length > 200) fields.company = 'Too long (max 200 chars)';
			else company = trimmed === '' ? null : trimmed;
		}
	}

	// projectType -------------------------------------------------------
	let projectType: ContactProjectType = 'other';
	if (!isString(b.projectType)) {
		fields.projectType = 'Required';
	} else if (!PROJECT_TYPES.includes(b.projectType as ContactProjectType)) {
		fields.projectType = 'Invalid value';
	} else {
		projectType = b.projectType as ContactProjectType;
	}

	// message -----------------------------------------------------------
	let message = '';
	if (!isString(b.message)) {
		fields.message = 'Required';
	} else {
		message = b.message.trim();
		if (!message) fields.message = 'Required';
		else if (message.length > 5000) fields.message = 'Too long (max 5000 chars)';
	}

	// submittedAt -------------------------------------------------------
	// Client sends ISO timestamp; we clamp to server time if it drifts
	// more than the tolerance (not an error — bad clocks happen).
	let submittedAt = new Date();
	if (isString(b.submittedAt)) {
		const parsed = new Date(b.submittedAt);
		if (Number.isNaN(parsed.getTime())) {
			fields.submittedAt = 'Invalid ISO timestamp';
		} else {
			const drift = Math.abs(parsed.getTime() - Date.now());
			submittedAt = drift > SUBMITTED_AT_TOLERANCE_MS ? new Date() : parsed;
		}
	} else {
		fields.submittedAt = 'Required';
	}

	// source ------------------------------------------------------------
	let source = '';
	if (!isString(b.source)) {
		fields.source = 'Required';
	} else {
		source = b.source;
		if (source.length > 500) fields.source = 'Too long (max 500 chars)';
	}

	if (Object.keys(fields).length > 0) {
		return { ok: false, fields };
	}

	return {
		ok: true,
		value: {
			name,
			email,
			company,
			project_type: projectType,
			message,
			submitted_at: submittedAt.toISOString(),
			source_path: source,
		},
	};
}

// ---------------------------------------------------------------------
// Request helpers
// ---------------------------------------------------------------------

function parseClientIp(forwarded: string | string[] | undefined): string | null {
	if (!forwarded) return null;
	const header = Array.isArray(forwarded) ? forwarded[0] : forwarded;
	// `x-forwarded-for: client, proxy1, proxy2` — the first IP is the
	// real client, the rest are proxies (Vercel's edge, etc.).
	const first = header.split(',')[0]?.trim();
	if (!first) return null;
	// Reject anything that doesn't look like an IP at all, since the
	// `inet` column will hard-error on bad values. A loose smoke test is
	// enough — Postgres will do the real parse.
	if (!/^[0-9a-fA-F.:]+$/.test(first)) return null;
	return first;
}

// ---------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------

export default async function handler(req: VercelRequest, res: VercelResponse) {
	// Method guard.
	if (req.method !== 'POST') {
		res.setHeader('Allow', 'POST');
		return res.status(405).json({ ok: false, error: 'method_not_allowed' });
	}

	// Origin guard.
	const origin = typeof req.headers.origin === 'string' ? req.headers.origin : undefined;
	if (!isOriginAllowed(origin)) {
		return res.status(403).json({ ok: false, error: 'forbidden' });
	}

	// Validate payload.
	const validation = validate(req.body);
	if (!validation.ok) {
		return res
			.status(400)
			.json({ ok: false, error: 'validation', fields: validation.fields });
	}

	// Server-captured metadata.
	const userAgent =
		typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : null;
	const clientIp = parseClientIp(req.headers['x-forwarded-for']);
	const isTest = isTestOrigin(origin);

	// Insert. `service_role` key bypasses RLS by design.
	let supabase: SupabaseClient;
	try {
		supabase = getSupabase();
	} catch (err) {
		console.error('[contact] supabase init failed', err);
		return res.status(500).json({ ok: false, error: 'server' });
	}

	const { data, error } = await supabase
		.from('contact_submissions')
		.insert({
			name: validation.value.name,
			email: validation.value.email,
			company: validation.value.company,
			project_type: validation.value.project_type,
			message: validation.value.message,
			submitted_at: validation.value.submitted_at,
			source_path: validation.value.source_path,
			client_ip: clientIp,
			user_agent: userAgent,
			is_test: isTest,
		})
		.select('id')
		.single();

	if (error || !data) {
		console.error('[contact] supabase insert failed', error);
		return res.status(500).json({ ok: false, error: 'server' });
	}

	console.log('[contact] submission stored', {
		id: data.id,
		is_test: isTest,
		project_type: validation.value.project_type,
	});

	// Notion mirror — awaited (a detached promise can be frozen once the
	// response is sent on serverless), but internally time-boxed and
	// failure-proof: a Notion outage costs a few seconds of latency, never
	// the submission. When email (Phase 4) lands, run both through
	// Promise.allSettled here.
	const notionPageId = await mirrorToNotion({
		rowId: data.id,
		name: validation.value.name,
		email: validation.value.email,
		company: validation.value.company,
		projectType: validation.value.project_type,
		message: validation.value.message,
		submittedAt: validation.value.submitted_at,
		sourcePath: validation.value.source_path,
		origin,
		isTest,
	});

	if (notionPageId) {
		// Back-fill the row so missed mirrors are queryable
		// (`notion_page_id IS NULL`) for a future backfill script.
		const { error: backfillError } = await supabase
			.from('contact_submissions')
			.update({ notion_page_id: notionPageId })
			.eq('id', data.id);
		if (backfillError) {
			console.error('[contact] notion_page_id backfill failed', {
				id: data.id,
				error: backfillError,
			});
		}
	}

	return res.status(200).json({ ok: true, id: data.id });
}
