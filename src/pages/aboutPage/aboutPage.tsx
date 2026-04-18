import Lenis from 'lenis';
import { useEffect } from 'react';
import { Navbar } from '@/common';
import { Footer } from '@/components';
import classes from './aboutPage.module.scss';
import {
	FoundationSection,
	HeroSection,
	MissionVisionSection,
	PhilosophySection,
	ValuesSection,
} from './sections';

export function AboutPage() {
	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	useEffect(() => {
		// Smooth wheel/touch scrolling via Lenis. Duration ~0.9s feels responsive
		// without lagging; bump up to 1.2 for more glide, down to 0.6 for snappier.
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

	return (
		<div className={classes.page}>
			<Navbar frosted instant />
			<main className={classes.main}>
				<HeroSection />
				<PhilosophySection />
				<MissionVisionSection />
				<ValuesSection />
				<FoundationSection />
			</main>
			<div className={classes.footerWrapper}>
				<Footer />
			</div>
		</div>
	);
}
