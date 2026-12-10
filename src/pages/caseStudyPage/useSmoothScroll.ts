import Lenis from 'lenis';
import { useEffect, useRef } from 'react';

// Same smooth-scroll setup as the About and FounderAccords pages. `key`
// (the case study slug) resets the page to the top whenever it changes.
export function useSmoothScroll(key?: string) {
	const lenisRef = useRef<Lenis | null>(null);

	useEffect(() => {
		const lenis = new Lenis({
			duration: 0.9,
			easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
			smoothWheel: true,
		});
		lenisRef.current = lenis;
		let rafId: number;
		const raf = (time: number) => {
			lenis.raf(time);
			rafId = requestAnimationFrame(raf);
		};
		rafId = requestAnimationFrame(raf);
		return () => {
			cancelAnimationFrame(rafId);
			lenis.destroy();
			lenisRef.current = null;
		};
	}, []);

	useEffect(() => {
		// Moving between case studies keeps this component (and its Lenis)
		// mounted. A plain window.scrollTo would be undone by a smooth scroll
		// still in flight, so jump through Lenis, which cancels it.
		const lenis = lenisRef.current;
		if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
		else window.scrollTo(0, 0);
	}, [key]);
}
