import Lenis from 'lenis';
import { useEffect } from 'react';
import { Navbar } from '@/common';
import { Footer } from '@/components';
import classes from './teamPage.module.scss';
import { FoundersSection, HeroSection, QuoteSection, TeamPhilosophySection } from './sections';

export function TeamPage() {
	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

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

	return (
		<div className={classes.page}>
			<Navbar frosted instant />
			<main className={classes.main}>
				<HeroSection />
				<QuoteSection />
				<FoundersSection />
				<TeamPhilosophySection />
			</main>
			<div className={classes.footerWrapper}>
				<Footer />
			</div>
		</div>
	);
}
