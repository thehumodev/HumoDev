// Post-build: emit per-route HTML for link previews.
//
// The site is an SPA, but WhatsApp / X / Slack / iMessage crawlers don't
// run JavaScript — they read the static HTML a URL serves. So routes that
// need their own share card get a copy of dist/index.html with the meta
// tags swapped, written to dist/<route>/index.html. Vercel's filesystem
// pass serves that file before the SPA rewrite kicks in (an explicit
// rewrite in vercel.json pins it down); the page itself boots identically
// since asset URLs are absolute.
//
// Runs as part of `npm run build`. Add a route: append to ROUTES below.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const DIST = resolve(import.meta.dirname, '..', 'dist');

// index.html is authored against the canonical domain, but link-preview
// crawlers must be able to actually FETCH the og:image — so every absolute
// URL is rewritten to the domain this build will really serve from.
// VERCEL_PROJECT_PRODUCTION_URL is the project's shortest production
// domain: humo-dev.vercel.app today, humodev.com automatically once the
// custom domain is connected. The fallback keeps local builds resolvable.
const CANONICAL_ORIGIN = 'https://humodev.com';
const ORIGIN = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'humo-dev.vercel.app'}`;

const ROUTES = [
	{
		path: 'founderaccords',
		title: 'FounderAccords From HUMO Group',
		description:
			'Give before you take. A founder community where what you’ve built counts for more than how you talk about it. India-first, lives on WhatsApp.',
		url: `${ORIGIN}/founderaccords`,
		image: `${ORIGIN}/assets/images/FounderAccordsLogo.jpeg`,
		imageType: 'image/jpeg',
		imageWidth: '1263',
		imageHeight: '689',
		imageAlt: 'FounderAccords logo',
	},
];

// Point the base page's own absolute URLs (og:url, og:image, twitter:image)
// at the live origin before deriving the per-route variants from it.
const base = readFileSync(resolve(DIST, 'index.html'), 'utf8').replaceAll(
	CANONICAL_ORIGIN,
	ORIGIN,
);
writeFileSync(resolve(DIST, 'index.html'), base);
console.log(`build-og-pages: absolute URLs -> ${ORIGIN}`);

// Replace the content="..." of one meta tag, asserting it exists — a
// silently-missed pattern would ship the wrong share card.
function setTag(html, pattern, value) {
	const re = new RegExp(`(<meta ${pattern} content=")[^"]*(")`);
	if (!re.test(html)) {
		throw new Error(`build-og-pages: tag not found in dist/index.html: ${pattern}`);
	}
	return html.replace(re, `$1${value}$2`);
}

for (const route of ROUTES) {
	let html = base.replace(/<title>[^<]*<\/title>/, `<title>${route.title}</title>`);
	html = setTag(html, 'name="description"', route.description);
	html = setTag(html, 'property="og:title"', route.title);
	html = setTag(html, 'property="og:description"', route.description);
	html = setTag(html, 'property="og:url"', route.url);
	html = setTag(html, 'property="og:image"', route.image);
	html = setTag(html, 'property="og:image:type"', route.imageType);
	html = setTag(html, 'property="og:image:width"', route.imageWidth);
	html = setTag(html, 'property="og:image:height"', route.imageHeight);
	html = setTag(html, 'property="og:image:alt"', route.imageAlt);
	html = setTag(html, 'name="twitter:title"', route.title);
	html = setTag(html, 'name="twitter:description"', route.description);
	html = setTag(html, 'name="twitter:image"', route.image);

	const out = resolve(DIST, route.path, 'index.html');
	mkdirSync(dirname(out), { recursive: true });
	writeFileSync(out, html);
	console.log(`build-og-pages: wrote ${route.path}/index.html`);
}
