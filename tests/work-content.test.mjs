import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';

const ROOT = resolve(import.meta.dirname, '..');
const raw = readFileSync(resolve(ROOT, 'src/content/work.json'), 'utf8');
const { caseStudies } = JSON.parse(raw);
const bySlug = Object.fromEntries(caseStudies.map((c) => [c.slug, c]));

test('has exactly three case studies in order', () => {
	assert.deepEqual(
		caseStudies.map((c) => c.slug),
		['ayaans-motion-academy', 'resense', 'nook'],
	);
});

test('no em or en dashes anywhere', () => {
	assert.doesNotMatch(raw, /—/);
	assert.doesNotMatch(raw, /–/);
});

test('names are spelled as the owner set them', () => {
	assert.deepEqual(
		caseStudies.map((c) => c.name),
		["Ayaan's Motion Academy", 'ReSense', 'Nook'],
	);
	assert.doesNotMatch(raw, /\bResense\b|Re:Sense|Nook\.ai/);
});

test('nook copy has no business data', () => {
	assert.doesNotMatch(
		JSON.stringify(bySlug.nook),
		/pric|\$|₹|credit|market|\bTAM\b|competitor|go-to-market|windows 1\d|windows-first|\bmac\b|macos|openai|anthropic|deepgram/i,
	);
});

test('statuses and result figures', () => {
	assert.equal(bySlug['ayaans-motion-academy'].status, 'Completed');
	assert.equal(bySlug.resense.status, 'In development');
	assert.equal(bySlug.nook.status, 'In development');
	assert.ok(bySlug['ayaans-motion-academy'].result.figure);
	assert.equal(bySlug.resense.result.figure, undefined);
	assert.equal(bySlug.nook.result.figure, undefined);
});

test('every image file exists and dimensions are set', () => {
	for (const c of caseStudies) {
		const images = [...(c.hero.image ? [c.hero.image] : []), ...c.gallery];
		for (const img of images) {
			assert.ok(existsSync(resolve(ROOT, 'public', `.${img.src}`)), `${c.slug}: missing ${img.src}`);
			assert.ok(Number.isInteger(img.width) && img.width > 0, `${img.src} width`);
			assert.ok(Number.isInteger(img.height) && img.height > 0, `${img.src} height`);
			assert.ok(img.alt && img.alt.length > 10, `${img.src} alt`);
		}
	}
});

test('nook has no images', () => {
	assert.equal(bySlug.nook.hero.kind, 'type');
	assert.equal(bySlug.nook.hero.image, undefined);
	assert.equal(bySlug.nook.gallery.length, 0);
});

test('next loops and never self-links', async () => {
	// work.ts is TypeScript; mirror its contract against the JSON order.
	const src = readFileSync(resolve(ROOT, 'src/content/work.ts'), 'utf8');
	assert.match(src, /\(i \+ 1\) % caseStudies\.length/);
	const order = caseStudies.map((c) => c.slug);
	const next = (slug) => order[(order.indexOf(slug) + 1) % order.length];
	assert.equal(next('ayaans-motion-academy'), 'resense');
	assert.equal(next('resense'), 'nook');
	assert.equal(next('nook'), 'ayaans-motion-academy');
	for (const s of order) assert.notEqual(next(s), s);
});

test('copy makes no claims beyond the owner facts', () => {
	// Lines the final review flagged as unsupported; each must stay out.
	const banned = [
		/school boards and competitive exams/,
		/Students and parents needed/,
		/The product worked/,
		/came from a different app/,
		/name mark, colour and type/,
		/should and should not do/,
		/plan for the first version is set/,
		/set up to be found in search/,
		/without a marketing budget/,
	];
	for (const re of banned) assert.doesNotMatch(raw, re);
});
