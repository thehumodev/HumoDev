import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import classes from './quoteSection.module.scss';

const ENTER_DURATION = 1.2;
const EASE = [0.22, 1, 0.36, 1] as const;

const blurInit = { opacity: 0, y: 20, filter: 'blur(12px)' };
const blurAnim = { opacity: 1, y: 0, filter: 'blur(0px)' };

export function QuoteSection() {
	// Trigger entrance animation once the section scrolls into view, instead of
	// on mount — otherwise the animation fires while the user is still on the
	// hero and is wasted before they see it.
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
		<section ref={ref} className={classes.quote}>
			<motion.p
				className={classes.text}
				initial={blurInit}
				animate={inView ? blurAnim : blurInit}
				transition={{ duration: ENTER_DURATION, ease: EASE }}
			>
				&ldquo;The gap between affordable and great was too wide to ignore.&rdquo;
			</motion.p>
		</section>
	);
}
