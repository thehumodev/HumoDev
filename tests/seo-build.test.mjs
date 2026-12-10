// Checks the static HTML the build writes for /work and the case studies.
// Needs a fresh `npm run build`; skipped when dist/ is missing.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test } from 'node:test';

const ROOT = resolve(import.meta.dirname, '..');
const DIST = resolve(ROOT, 'dist');
const ORIGIN = 'https://humodev.com';
const skip = !existsSync(join(DIST, 'index.html')) && 'run npm run build first';

const read = (p) => readFileSync(resolve(ROOT, p), 'utf8');
const meta = JSON.parse(read('src/seo/pages.json'));
const { caseStudies } = JSON.parse(read('src/content/work.json'));
const paths = ['/work', ...caseStudies.map((c) => `/work/${c.slug}`)];
const html = (path) => readFileSync(join(DIST, `.${path}`, 'index.html'), 'utf8');
const graph = (path) => {
	const m = html(path).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
	assert.ok(m, `${path}: no JSON-LD`);
	return JSON.parse(m[1])['@graph'];
};

test('each work page has its own static HTML and meta', { skip }, () => {
	for (const path of paths) {
		const page = meta.pages.find((p) => p.path === path);
		assert.ok(page, `pages.json has ${path}`);
		const h = html(path);
		const title = h.match(/<title>([^<]*)<\/title>/)[1].replaceAll('&amp;', '&').replaceAll('&#39;', "'");
		assert.equal(title, page.title, `${path} title`);
		assert.match(h, new RegExp(`<link rel="canonical" href="${ORIGIN}${path}"`));
		assert.match(h, new RegExp(`property="og:image" content="[^"]*${page.ogImage.replace(/[.]/g, '\\.')}"`));
		const pre = h.slice(h.indexOf('class="seo-prerender"'));
		assert.match(pre, /<h1>[^<]+<\/h1>/, `${path} crawler h1`);
	}
});

test('titles are under 60 characters with no dashes', { skip }, () => {
	for (const path of paths) {
		const page = meta.pages.find((p) => p.path === path);
		assert.ok(page.title.length < 60, `${path}: ${page.title.length}`);
		assert.doesNotMatch(page.title + page.description + page.ogImageAlt, /[–—]/);
	}
});

test('case studies carry CreativeWork and a 3-step breadcrumb', { skip }, () => {
	for (const c of caseStudies) {
		const g = graph(`/work/${c.slug}`);
		const cw = g.find((n) => n['@type'] === 'CreativeWork');
		assert.ok(cw, `${c.slug}: CreativeWork`);
		assert.equal(cw.name, c.name);
		assert.equal(cw.creator['@id'], `${ORIGIN}/#organization`);
		assert.deepEqual(cw.about, { '@type': 'Organization', name: c.name });
		const crumbs = g.find((n) => n['@type'] === 'BreadcrumbList');
		assert.deepEqual(
			crumbs.itemListElement.map((i) => i.name),
			['Home', 'Work', c.name],
		);
	}
});

test('/work is a CollectionPage with an ItemList in content order', { skip }, () => {
	const g = graph('/work');
	assert.ok(g.some((n) => n['@type'] === 'CollectionPage'));
	const list = g.find((n) => n['@type'] === 'ItemList');
	assert.deepEqual(
		list.itemListElement.map((i) => i.url),
		caseStudies.map((c) => `${ORIGIN}/work/${c.slug}`),
	);
});

test('sitemap and llms.txt list the work pages', { skip }, () => {
	const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
	for (const path of paths) assert.ok(sitemap.includes(`<loc>${ORIGIN}${path}</loc>`), `sitemap ${path}`);
	const llms = readFileSync(join(DIST, 'llms.txt'), 'utf8');
	const work = llms.split('## Work')[1];
	assert.ok(work, 'llms.txt has a ## Work section');
	for (const c of caseStudies) assert.ok(work.split('\n## ')[0].includes(`${ORIGIN}/work/${c.slug}`), `llms ${c.slug}`);
});

test('trailing-slash rewrites exist for every work page', () => {
	const { rewrites } = JSON.parse(read('vercel.json'));
	for (const path of paths) {
		for (const source of [path, `${path}/`]) {
			assert.ok(rewrites.some((r) => r.source === source && r.destination === `${path}/index.html`), source);
		}
	}
});

test('no em dashes in built work pages', { skip }, () => {
	const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
	for (const f of walk(join(DIST, 'work'))) assert.doesNotMatch(readFileSync(f, 'utf8'), /—/, f);
});
