import { useEffect, useRef, useState } from 'react';
import { TeamHeroSection } from '@/pages/homepage/sections';
import classes from './teamPhilosophySection.module.scss';

// Reuses the homepage's TeamHeroSection ("We care about what we build…
// Most importantly the why.") so the word-by-word stagger and italic accent
// stay identical. The homepage is section-locked and drives `isActive` from
// the active-section state; here we use smooth scroll, so an
// IntersectionObserver fires it once the section scrolls into view.
export function TeamPhilosophySection() {
	const ref = useRef<HTMLElement>(null);
	const [inView, setInView] = useState(false);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const obs = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting) {
					setInView(true);
					obs.disconnect();
				}
			},
			{ threshold: 0.4 },
		);
		obs.observe(el);
		return () => obs.disconnect();
	}, []);

	return (
		<section ref={ref} className={classes.section}>
			<TeamHeroSection isActive={inView} />
		</section>
	);
}
