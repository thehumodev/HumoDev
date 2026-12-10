import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import seo from './pages.json';

// Keeps <title>, description, canonical and share tags in step with the
// route during client-side navigation. Direct loads already get the right
// tags from the per-route HTML the build writes (scripts/build-seo-pages.mjs);
// this covers moves inside the app — the browser tab, history entries, and
// Google, which renders the SPA and reads the live document.

type PageMeta = (typeof seo.pages)[number];
const byPath = new Map<string, PageMeta>(seo.pages.map((p) => [p.path, p]));

function setTag(selector: string, create: () => HTMLElement, attr: string, value: string) {
	let el = document.head.querySelector<HTMLElement>(selector);
	if (!el) {
		el = create();
		document.head.appendChild(el);
	}
	el.setAttribute(attr, value);
}

const meta = (key: 'name' | 'property', name: string, value: string) =>
	setTag(
		`meta[${key}="${name}"]`,
		() => {
			const m = document.createElement('meta');
			m.setAttribute(key, name);
			return m;
		},
		'content',
		value,
	);

export function usePageMeta() {
	const { pathname } = useLocation();

	useEffect(() => {
		const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
		const page = byPath.get(path);
		// Unknown paths redirect elsewhere (e.g. /services/foo → /services);
		// the destination's own run of this effect sets its tags.
		if (!page) return;

		const url = `${seo.site.url}${path === '/' ? '/' : path}`;
		const image = page.ogImage.startsWith('http') ? page.ogImage : `${seo.site.url}${page.ogImage}`;

		document.title = page.title;
		meta('name', 'description', page.description);
		setTag(
			'link[rel="canonical"]',
			() => {
				const l = document.createElement('link');
				l.rel = 'canonical';
				return l;
			},
			'href',
			url,
		);
		meta('property', 'og:title', page.title);
		meta('property', 'og:description', page.description);
		meta('property', 'og:url', url);
		meta('property', 'og:image', image);
		meta('name', 'twitter:title', page.title);
		meta('name', 'twitter:description', page.description);
		meta('name', 'twitter:image', image);
	}, [pathname]);
}
