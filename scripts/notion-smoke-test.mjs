// Smoke test for the Notion contact mirror (api/_notion.ts).
//
// Exercises the REAL mirrorToNotion code path with the credentials from
// .env — verifies the token, the database connection (the "share with the
// integration" step), and the property schema in one shot. Creates one
// entry marked Test = checked, titled so it's obviously deletable.
//
// Usage:  node scripts/notion-smoke-test.mjs
// Requires Node ≥ 23 (built-in TypeScript type stripping).

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Minimal .env loader — no dotenv dependency for a one-shot script.
const envPath = resolve(import.meta.dirname, '..', '.env');
for (const line of readFileSync(envPath, 'utf8').split('\n')) {
	const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
	if (match && !(match[1] in process.env)) {
		process.env[match[1]] = match[2].replace(/^["']|["']$/g, '');
	}
}

const { mirrorToNotion } = await import('../api/_notion.ts');

const pageId = await mirrorToNotion({
	rowId: 'smoke-test-not-a-real-row',
	name: 'Smoke test (delete me)',
	email: 'smoke-test@humodev.com',
	company: 'HUMO internal',
	projectType: 'mvp',
	message:
		'End-to-end smoke test of the Notion mirror. If you can read this in the Website Contact Submissions database, the token, the database connection, and the schema all work.',
	submittedAt: new Date().toISOString(),
	sourcePath: '/contact',
	origin: 'https://humodev.com',
	isTest: true,
});

if (pageId) {
	console.log(`OK — Notion page created: ${pageId}`);
	process.exit(0);
} else {
	console.error('FAILED — no page created. See the error logged above.');
	process.exit(1);
}
