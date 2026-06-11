// Notion mirror for contact submissions (CONTACT_BACKEND_PLAN.md, Phase 5).
//
// Every successful Supabase insert is mirrored as a page in the team's
// "Website Contact Submissions" database so triage happens in Notion
// instead of the database. Mirroring is strictly best-effort: any failure
// here is logged with the row UUID and the submission still succeeds —
// rows with `notion_page_id IS NULL` can be backfilled later.
//
// Uses the raw Notion REST API (no SDK dependency). The underscore file
// name keeps Vercel from exposing this module as an endpoint.

import type { ContactProjectType } from '../src/pages/contactPage/contactSubmit';

// Pinned API version — with it, `parent: { database_id }` works for
// single-source databases like ours. Bump deliberately, not casually:
// 2025+ versions change page creation to data-source parents.
const NOTION_VERSION = '2022-06-28';

// The Notion API is the slowest third party in the fan-out (1–3s typical).
// Bound it so a Notion outage can't hold the user's submit spinner hostage.
const NOTION_TIMEOUT_MS = 5_000;

// Notion hard-caps a rich text item at 2000 chars. Stay under it with
// margin: the table property gets one truncated chunk, the page body gets
// the full message split into ≤1900-char paragraphs.
const RICH_TEXT_CHUNK = 1_900;

// DB values → the Select option labels pre-created on the database.
// (Select options must exist before the API can set them.)
const PROJECT_TYPE_LABELS: Record<ContactProjectType, string> = {
	'web-dev': 'Web / Product Development',
	branding: 'Branding & Strategy',
	mvp: 'MVP',
	other: 'Something else',
};

export interface NotionMirrorInput {
	/** Supabase row UUID — cross-reference + log correlation. */
	rowId: string;
	name: string;
	email: string;
	company: string | null;
	projectType: ContactProjectType;
	message: string;
	/** ISO timestamp. */
	submittedAt: string;
	/** Path the form was opened from, e.g. "/contact". */
	sourcePath: string;
	/** Validated Origin header — combined with sourcePath into a full URL. */
	origin: string | undefined;
	isTest: boolean;
}

function chunkMessage(message: string): string[] {
	const chunks: string[] = [];
	for (let i = 0; i < message.length; i += RICH_TEXT_CHUNK) {
		chunks.push(message.slice(i, i + RICH_TEXT_CHUNK));
	}
	return chunks.length > 0 ? chunks : [''];
}

function sourceUrl(origin: string | undefined, sourcePath: string): string | null {
	if (/^https?:\/\//.test(sourcePath)) return sourcePath;
	if (!origin) return null;
	return `${origin}${sourcePath.startsWith('/') ? '' : '/'}${sourcePath}`;
}

function buildPagePayload(databaseId: string, input: NotionMirrorInput): Record<string, unknown> {
	const truncated =
		input.message.length > RICH_TEXT_CHUNK
			? `${input.message.slice(0, RICH_TEXT_CHUNK)}… [truncated — full message inside this page]`
			: input.message;
	const url = sourceUrl(input.origin, input.sourcePath);

	return {
		parent: { database_id: databaseId },
		properties: {
			Name: { title: [{ text: { content: input.name } }] },
			Email: { email: input.email },
			Company: { rich_text: input.company ? [{ text: { content: input.company } }] : [] },
			'Project type': { select: { name: PROJECT_TYPE_LABELS[input.projectType] } },
			Status: { select: { name: 'New' } },
			Message: { rich_text: [{ text: { content: truncated } }] },
			'Submitted at': { date: { start: input.submittedAt } },
			Source: { url },
			Test: { checkbox: input.isTest },
			'DB ID': { rich_text: [{ text: { content: input.rowId } }] },
		},
		// Full message lives in the page body so nothing is lost to the
		// table column's truncation.
		children: [
			{
				object: 'block',
				type: 'heading_3',
				heading_3: { rich_text: [{ text: { content: 'Message' } }] },
			},
			...chunkMessage(input.message).map((chunk) => ({
				object: 'block',
				type: 'paragraph',
				paragraph: { rich_text: [{ text: { content: chunk } }] },
			})),
		],
	};
}

/**
 * Mirror a stored submission into the Notion database.
 *
 * Returns the created Notion page id, or null when mirroring was skipped
 * (env vars not set) or failed — both already logged. Never throws.
 */
export async function mirrorToNotion(input: NotionMirrorInput): Promise<string | null> {
	const token = process.env.NOTION_API_TOKEN;
	const databaseId = process.env.NOTION_DATABASE_ID;
	if (!token || !databaseId) {
		console.warn('[contact] notion mirror skipped — NOTION_API_TOKEN / NOTION_DATABASE_ID not set', {
			id: input.rowId,
		});
		return null;
	}

	try {
		const response = await fetch('https://api.notion.com/v1/pages', {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${token}`,
				'Notion-Version': NOTION_VERSION,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(buildPagePayload(databaseId, input)),
			signal: AbortSignal.timeout(NOTION_TIMEOUT_MS),
		});

		if (!response.ok) {
			// Notion sends structured errors — capture them for the runbook.
			const body = await response.text().catch(() => '<unreadable>');
			console.error('[contact] notion mirror failed', {
				id: input.rowId,
				status: response.status,
				body: body.slice(0, 500),
			});
			return null;
		}

		const page = (await response.json()) as { id?: string };
		if (!page.id) {
			console.error('[contact] notion mirror: response missing page id', { id: input.rowId });
			return null;
		}
		return page.id;
	} catch (err) {
		// Timeout, DNS, TLS — anything network-shaped lands here.
		console.error('[contact] notion mirror errored', { id: input.rowId, err });
		return null;
	}
}
