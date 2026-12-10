import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import styles from './app.module.scss';
import { HomePage } from './pages/homepage';
import { InitialSection } from './pages/homepage/sections';
import { usePageMeta } from './seo/usePageMeta';

// Route-level code splitting. The homepage (default entry) stays in the
// main bundle; every other page is its own chunk so the first load ships
// less JavaScript. prefetchRoutes() warms every chunk during the first
// idle period — typically while the intro plays — so SPA navigations
// never wait on the network. React Router wraps navigations in
// startTransition, so even an unprefetched chunk keeps the current page
// on screen while it loads instead of flashing the Suspense fallback.
const AboutPage = lazy(() => import('./pages/aboutPage').then((m) => ({ default: m.AboutPage })));
const ServicesPage = lazy(() =>
	import('./pages/servicesPage').then((m) => ({ default: m.ServicesPage })),
);
const ServicePage = lazy(() =>
	import('./pages/servicePage').then((m) => ({ default: m.ServicePage })),
);
const TeamPage = lazy(() => import('./pages/teamPage').then((m) => ({ default: m.TeamPage })));
const FounderAccordsPage = lazy(() =>
	import('./pages/founderAccordsPage').then((m) => ({ default: m.FounderAccordsPage })),
);
const ContactPage = lazy(() =>
	import('./pages/contactPage').then((m) => ({ default: m.ContactPage })),
);
const WorkPage = lazy(() => import('./pages/workPage').then((m) => ({ default: m.WorkPage })));
const CaseStudyPage = lazy(() =>
	import('./pages/caseStudyPage').then((m) => ({ default: m.CaseStudyPage })),
);

// Vite resolves repeat dynamic imports of the same module to the cached
// chunk, so these are no-ops anywhere a chunk is already loaded.
function prefetchRoutes() {
	void import('./pages/aboutPage');
	void import('./pages/servicesPage');
	void import('./pages/servicePage');
	void import('./pages/teamPage');
	void import('./pages/founderAccordsPage');
	void import('./pages/contactPage');
	void import('./pages/workPage');
	void import('./pages/caseStudyPage');
}

// Module-level so it survives route changes but resets on a real page load:
// the intro (video / logo animation) and the navbar drop-in play once per
// JS session — first load or refresh — never again on SPA returns to '/'.
let homeIntroDone = false;

function HomeFlow() {
	// Captured at mount: was the intro already completed this session?
	// (A ref, not the live flag — the flag flips mid-mount when the intro
	// finishes, and that first post-intro render must keep the choreographed
	// navbar drop-in rather than switching to the instant variant.)
	const skippedIntro = useRef(homeIntroDone).current;
	const [showMainPage, setShowMainPage] = useState<boolean>(skippedIntro);

	useEffect(() => {
		if (showMainPage) homeIntroDone = true;
	}, [showMainPage]);

	return showMainPage ? (
		<HomePage instantNav={skippedIntro} />
	) : (
		<InitialSection setShowMainPage={setShowMainPage} />
	);
}

function App() {
	usePageMeta();

	useEffect(() => {
		// lib.dom types requestIdleCallback as always present, but Safari
		// still doesn't implement it — hence typeof, not `in` narrowing.
		if (typeof window.requestIdleCallback === 'function') {
			const id = window.requestIdleCallback(prefetchRoutes);
			return () => window.cancelIdleCallback(id);
		}
		const id = window.setTimeout(prefetchRoutes, 2000);
		return () => window.clearTimeout(id);
	}, []);

	return (
		<div className={styles.app}>
			{/* null fallback: only direct loads of a split route ever see it,
			    and the page background is already black. */}
			<Suspense fallback={null}>
				<Routes>
					<Route path="/" element={<HomeFlow />} />
					<Route path="/about" element={<AboutPage />} />
					<Route path="/services" element={<ServicesPage />} />
					<Route path="/services/:slug" element={<ServicePage />} />
					<Route path="/team" element={<TeamPage />} />
					<Route path="/founderaccords" element={<FounderAccordsPage />} />
					<Route path="/contact" element={<ContactPage />} />
					<Route path="/work" element={<WorkPage />} />
					<Route path="/work/:slug" element={<CaseStudyPage />} />
				</Routes>
			</Suspense>
		</div>
	);
}

export default App;
