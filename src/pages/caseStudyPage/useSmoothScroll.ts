import Lenis from 'lenis';
import { useEffect } from 'react';

// Same smooth-scroll setup as the About and FounderAccords pages: start at
// the top, then let Lenis drive wheel and touch scrolling.
export function useSmoothScroll(key?: string) {
	useEffect(() => {
		window.scrollTo(0, 0);
	}, [key]);

	useEffect(() => {
		const lenis = new Lenis({
			duration: 0.9,
			easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
			smoothWheel: true,
		});
		let rafId: number;
		const raf = (time: number) => {
			lenis.raf(time);
			rafId = requestAnimationFrame(raf);
		};
		rafId = requestAnimationFrame(raf);
		return () => {
			cancelAnimationFrame(rafId);
			lenis.destroy();
		};
	}, []);
}
