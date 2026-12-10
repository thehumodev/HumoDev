// Post-build: emit a static HTML file per route for crawlers, plus
// sitemap.xml, llms.txt and llms-full.txt. Runs as part of `npm run build`.
//
// The site is an SPA: the HTML it serves is an empty shell that React fills
// in. Google renders JavaScript (late), but link-preview bots (WhatsApp, X,
// Slack, iMessage) and most AI crawlers (GPTBot, ClaudeBot, PerplexityBot)
// don't — to them every page was blank and shared the homepage's card. So
// each route gets a copy of dist/index.html with:
//   • its own <title>, description, canonical, Open Graph and Twitter tags
//   • JSON-LD structured data (Organization, WebSite, WebPage, breadcrumbs,
//     Service / Person where relevant)
//   • the page's real copy as semantic HTML inside #root — readable without
//     JavaScript, visually hidden, and replaced the moment React mounts
//     (createRoot clears the container), so visitors never see it.
//
// Every value comes from src/seo/pages.json (meta, which the app also reads
// to update the title and tags on client-side navigation) and
// src/seo/content.json (copy and structured data). Add a page: add it to
// both, add its rewrite to vercel.json (checked below), and generate its
// thumbnail with scripts/generate-og-images.mjs.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const DIST = resolve(ROOT, 'dist');
// pages.json: per-page meta (title, description, thumbnail) — also bundled
// into the app for client-side navigation, so it stays small.
// content.json: crawler copy, structured-data details and Q&A — build-only.
const readJson = (p) => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8'));
const meta = readJson('src/seo/pages.json');
const content = readJson('src/seo/content.json');
const site = { ...meta.site, ...content.site };
const { faq } = content;
// Case study copy lives in src/content/work.json (the pages render the same
// file), so /work and /work/<slug> derive their crawler copy from it rather
// than repeating it in content.json.
const { caseStudies } = readJson('src/content/work.json');
const pages = meta.pages.map((p) => {
	const c = content.pages[p.path] ?? workContent(p.path);
	if (!c) throw new Error(`build-seo-pages: src/seo/content.json has no entry for ${p.path}`);
	return { ...p, ...c };
});

function workContent(path) {
	if (path === '/work') {
		return {
			schemaType: 'CollectionPage',
			h1: 'Selected work',
			itemList: caseStudies.map((c) => `/work/${c.slug}`),
			sections: [
				{
					p: [
						'Brands, websites and apps HUMO has designed and built with founders, from a coaching institute in Ranchi to AI products in development.',
					],
				},
				{
					h2: 'Case studies',
					links: caseStudies.map((c) => ({ href: `/work/${c.slug}`, label: `${c.name}: ${c.summary}` })),
				},
			],
		};
	}
	const study = caseStudies.find((c) => `/work/${c.slug}` === path);
	if (!study) return null;
	const i = caseStudies.indexOf(study);
	const next = caseStudies[(i + 1) % caseStudies.length];
	const result = study.result.figure
		? [`${study.result.figure} ${study.result.figureLabel}.`, ...study.result.text]
		: study.result.text;
	return {
		schemaType: 'WebPage',
		caseStudy: study,
		h1: study.name,
		sections: [
			{ p: [`Case study · ${study.sector}`, study.summary] },
			{ list: study.facts.map((f) => `${f.label}: ${f.value}`) },
			{ h2: 'The challenge', p: study.challenge },
			{ h2: 'What we did', p: [study.whatWeDid.intro], list: study.whatWeDid.items },
			{ h2: 'The result', p: result },
			{ h2: 'Next case study', link: { href: `/work/${next.slug}`, label: next.name } },
			{ link: { href: '/contact', label: "Tell us what you're building" } },
		],
	};
}

// Canonical URLs always point at the production domain, including on
// preview deployments — previews must never compete with it in search.
const ORIGIN = site.url;
const abs = (p) => (p.startsWith('http') ? p : `${ORIGIN}${p}`);
const urlOf = (page) => abs(page.path === '/' ? '/' : page.path);
const byPath = Object.fromEntries(pages.map((p) => [p.path, p]));
const today = new Date().toISOString().slice(0, 10);

const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// ---------------------------------------------------------------------------
// <head>
// ---------------------------------------------------------------------------

function imageOf(page) {
	return {
		url: abs(page.ogImage),
		type: page.ogImageType ?? 'image/jpeg',
		width: page.ogImageWidth ?? 1200,
		height: page.ogImageHeight ?? 630,
		alt: page.ogImageAlt,
	};
}

function breadcrumbs(page) {
	if (page.path === '/') return null;
	const chain = [byPath['/']];
	if (page.parent) chain.push(byPath[page.parent]);
	chain.push(page);
	return {
		'@type': 'BreadcrumbList',
		'@id': `${urlOf(page)}#breadcrumb`,
		itemListElement: chain.map((p, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: p.name,
			item: urlOf(p),
		})),
	};
}

function jsonLd(page) {
	const url = urlOf(page);
	const img = imageOf(page);
	const orgId = `${ORIGIN}/#organization`;
	const founders = site.founders.map((f) => ({
		'@type': 'Person',
		name: f.name,
		jobTitle: f.jobTitle,
		sameAs: [f.sameAs],
		worksFor: { '@id': orgId },
	}));

	const graph = [
		{
			'@type': 'Organization',
			'@id': orgId,
			name: site.name,
			alternateName: site.alternateName,
			url: `${ORIGIN}/`,
			logo: { '@type': 'ImageObject', url: abs(site.logo) },
			email: site.email,
			slogan: site.tagline,
			description: site.description,
			areaServed: site.areaServed,
			knowsAbout: site.knowsAbout,
			sameAs: site.sameAs,
			founder: founders.map(({ worksFor, ...f }) => f),
			contactPoint: {
				'@type': 'ContactPoint',
				contactType: 'sales',
				email: site.email,
				url: `${ORIGIN}/contact`,
				availableLanguage: 'English',
			},
		},
		{
			'@type': 'WebSite',
			'@id': `${ORIGIN}/#website`,
			url: `${ORIGIN}/`,
			name: site.name,
			description: site.description,
			publisher: { '@id': orgId },
			inLanguage: 'en',
		},
	];

	const crumbs = breadcrumbs(page);
	graph.push({
		'@type': page.schemaType === 'Service' ? 'WebPage' : page.schemaType,
		'@id': `${url}#webpage`,
		url,
		name: page.title,
		description: page.description,
		isPartOf: { '@id': `${ORIGIN}/#website` },
		about: { '@id': orgId },
		primaryImageOfPage: { '@type': 'ImageObject', url: img.url, width: img.width, height: img.height },
		inLanguage: 'en',
		...(crumbs ? { breadcrumb: { '@id': crumbs['@id'] } } : {}),
	});
	if (crumbs) graph.push(crumbs);

	if (page.service) {
		graph.push({
			'@type': 'Service',
			'@id': `${url}#service`,
			name: page.service.name,
			serviceType: page.service.serviceType,
			description: page.description,
			url,
			provider: { '@id': orgId },
			areaServed: site.areaServed,
			hasOfferCatalog: {
				'@type': 'OfferCatalog',
				name: `${page.name} capabilities`,
				itemListElement: page.service.capabilities.map((c) => ({
					'@type': 'Offer',
					itemOffered: { '@type': 'Service', name: c.name, description: c.description },
				})),
			},
		});
	}

	if (page.caseStudy) {
		const study = page.caseStudy;
		graph.push({
			'@type': 'CreativeWork',
			'@id': `${url}#casestudy`,
			name: study.name,
			headline: page.title,
			description: page.description,
			url,
			image: img.url,
			genre: 'Case study',
			keywords: [study.sector, ...study.facts.filter((f) => f.label === 'Services').map((f) => f.value)].join(', '),
			creator: { '@id': orgId },
			publisher: { '@id': orgId },
			about: { '@type': 'Organization', name: study.name },
			mainEntityOfPage: { '@id': `${url}#webpage` },
			inLanguage: 'en',
		});
	}

	if (page.itemList) {
		graph.push({
			'@type': 'ItemList',
			'@id': `${url}#list`,
			itemListElement: page.itemList.map((p, i) => ({
				'@type': 'ListItem',
				position: i + 1,
				url: urlOf(byPath[p]),
				name: byPath[p].name,
			})),
		});
	}

	if (page.path === '/team') graph.push(...founders);

	// `<` escaped so no string value can close the script element early.
	return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
}

function head(page) {
	const url = urlOf(page);
	const img = imageOf(page);
	const title = esc(page.title);
	const description = esc(page.description);
	return `<!-- seo:start: generated by scripts/build-seo-pages.mjs from src/seo/pages.json -->
		<title>${title}</title>
		<meta name="description" content="${description}" />
		<link rel="canonical" href="${url}" />
		<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
		<meta name="author" content="${esc(site.name)}" />
		<meta property="og:site_name" content="${esc(site.name)}" />
		<meta property="og:locale" content="en_US" />
		<meta property="og:type" content="website" />
		<meta property="og:title" content="${title}" />
		<meta property="og:description" content="${description}" />
		<meta property="og:url" content="${url}" />
		<meta property="og:image" content="${img.url}" />
		<meta property="og:image:secure_url" content="${img.url}" />
		<meta property="og:image:type" content="${img.type}" />
		<meta property="og:image:width" content="${img.width}" />
		<meta property="og:image:height" content="${img.height}" />
		<meta property="og:image:alt" content="${esc(img.alt)}" />
		<meta name="twitter:card" content="summary_large_image" />
		<meta name="twitter:site" content="${esc(site.twitter)}" />
		<meta name="twitter:title" content="${title}" />
		<meta name="twitter:description" content="${description}" />
		<meta name="twitter:image" content="${img.url}" />
		<meta name="twitter:image:alt" content="${esc(img.alt)}" />
		<script type="application/ld+json">${jsonLd(page)}</script>
		<!-- seo:end -->`;
}

// ---------------------------------------------------------------------------
// Crawler-readable body copy
// ---------------------------------------------------------------------------

const NAV = ['/', '/about', '/services', '/services/launch', '/services/scale', '/services/evolve', '/work', '/team', '/contact'];

function link(l) {
	return `<a href="${esc(l.href)}">${esc(l.label)}</a>`;
}

function section(s) {
	const parts = [];
	if (s.h2) parts.push(`<h2>${esc(s.h2)}</h2>`);
	for (const p of s.p ?? []) parts.push(`<p>${esc(p)}</p>`);
	if (s.list) parts.push(`<ul>${s.list.map((li) => `<li>${esc(li)}</li>`).join('')}</ul>`);
	if (s.link) parts.push(`<p>${link(s.link)}</p>`);
	if (s.links) parts.push(`<ul>${s.links.map((l) => `<li>${link(l)}</li>`).join('')}</ul>`);
	return `<section>${parts.join('')}</section>`;
}

function body(page) {
	const nav = NAV.map((p) => link({ href: p, label: byPath[p].name })).join(' ');
	const social = site.sameAs.map((u) => `<a href="${esc(u)}" rel="me">${esc(new URL(u).hostname.replace('www.', ''))}</a>`);
	return `<!-- seo:content: crawler copy, replaced when React mounts -->
			<div class="seo-prerender">
				<header><a href="/">${esc(site.name)}</a><nav>${nav}</nav></header>
				<main><h1>${esc(page.h1)}</h1>${page.sections.map(section).join('')}</main>
				<footer><p>${esc(site.name)}: ${esc(site.description)}</p><p><a href="mailto:${esc(site.email)}">${esc(site.email)}</a> ${social.join(' ')}</p></footer>
			</div>`;
}

// ---------------------------------------------------------------------------
// Write pages
// ---------------------------------------------------------------------------

const template = readFileSync(resolve(DIST, 'index.html'), 'utf8');
const HEAD_RE = /<!-- seo:start[\s\S]*?<!-- seo:end -->/;
const BODY_RE = /<!-- seo:content -->/;
if (!HEAD_RE.test(template) || !BODY_RE.test(template)) {
	throw new Error('build-seo-pages: seo:start/seo:end or seo:content marker missing from index.html');
}

// Every non-root page must have an explicit rewrite to its file, or Vercel's
// SPA fallback would serve the homepage's HTML (and card) for it.
const vercel = JSON.parse(readFileSync(resolve(ROOT, 'vercel.json'), 'utf8'));
for (const page of pages) {
	if (page.path === '/') continue;
	const dest = `${page.path}/index.html`;
	for (const source of [page.path, `${page.path}/`]) {
		const ok = vercel.rewrites.some((r) => r.source === source && r.destination === dest);
		if (!ok) throw new Error(`build-seo-pages: vercel.json needs { "source": "${source}", "destination": "${dest}" }`);
	}
}

for (const page of pages) {
	const html = template.replace(HEAD_RE, head(page)).replace(BODY_RE, body(page));
	const out = page.path === '/' ? resolve(DIST, 'index.html') : resolve(DIST, `.${page.path}`, 'index.html');
	mkdirSync(dirname(out), { recursive: true });
	writeFileSync(out, html);
	console.log(`build-seo-pages: ${page.path} -> ${out.slice(DIST.length + 1)}`);
}

// ---------------------------------------------------------------------------
// sitemap.xml
// ---------------------------------------------------------------------------

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages
	.map(
		(p) => `	<url>
		<loc>${urlOf(p)}</loc>
		<lastmod>${today}</lastmod>
		<image:image><image:loc>${imageOf(p).url}</image:loc></image:image>
	</url>`,
	)
	.join('\n')}
</urlset>
`;
writeFileSync(resolve(DIST, 'sitemap.xml'), sitemap);
console.log('build-seo-pages: sitemap.xml');

// ---------------------------------------------------------------------------
// llms.txt (https://llmstxt.org) and llms-full.txt — plain-text summaries
// for AI answer engines.
// ---------------------------------------------------------------------------

const line = (p) => `- [${p.name}](${urlOf(p)}): ${p.description}`;
const llms = `# ${site.name}

> ${site.description}

${site.name} (${site.url.replace('https://', '')}) works with startup founders and businesses of all sizes, ${site.areaServed.toLowerCase()}. Strategy, design and development sit in one team. Contact: ${site.email}.

## Services

${['/services/launch', '/services/scale', '/services/evolve'].map((p) => line(byPath[p])).join('\n')}

## Work

${['/work', ...caseStudies.map((c) => `/work/${c.slug}`)].map((p) => line(byPath[p])).join('\n')}

## Company

${['/', '/about', '/services', '/team', '/contact'].map((p) => line(byPath[p])).join('\n')}

## Questions founders ask

${faq.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}

## Optional

- [Full site text](${ORIGIN}/llms-full.txt): every page's copy in one file
- [${byPath['/founderaccords'].name}](${urlOf(byPath['/founderaccords'])}): ${byPath['/founderaccords'].description}
`;
writeFileSync(resolve(DIST, 'llms.txt'), llms);

const md = (s) =>
	[
		s.h2 ? `### ${s.h2}` : '',
		...(s.p ?? []),
		...(s.list ?? []).map((li) => `- ${li}`),
		s.link ? `[${s.link.label}](${abs(s.link.href)})` : '',
		...(s.links ?? []).map((l) => `- [${l.label}](${abs(l.href)})`),
	]
		.filter(Boolean)
		.join('\n\n');
const full = `# ${site.name}: full site text

> ${site.description}

${pages.map((p) => `## ${p.name}: ${p.h1}\n\nURL: ${urlOf(p)}\n\n${p.sections.map(md).join('\n\n')}`).join('\n\n---\n\n')}
`;
writeFileSync(resolve(DIST, 'llms-full.txt'), full);
console.log('build-seo-pages: llms.txt, llms-full.txt');
