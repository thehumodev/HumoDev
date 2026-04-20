import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import classes from './foundersSection.module.scss';

type Founder = {
	role: string;
	name: string;
	description: string;
	image: string;
};

const FOUNDERS: { hero: Founder; left: Founder; right: Founder } = {
	hero: {
		role: 'CO-FOUNDER & CEO',
		name: 'Umar Quasim',
		description:
			"Leads with a designer's instinct and a founder's conviction. Making sure every decision at HUMO is made with both craft and clarity.",
		image: '/assets/images/UQ.webp',
	},
	left: {
		role: 'CO-FOUNDER & COO',
		name: 'Omar Khan',
		description:
			'Turns plans into delivery. He owns the systems and the trust that comes from shipping what was promised, every time.',
		image: '/assets/images/OK.webp',
	},
	right: {
		role: 'CO-FOUNDER & CTO',
		name: 'Mayank Kumar',
		description:
			'Builds the foundation everything else stands on. Technology that serves the experience, never competes with it.',
		image: '/assets/images/MKP.webp',
	},
};

const ENTER_DURATION = 1.0;
const ROLE_DELAY = 0.2;
const NAME_DELAY = 0.4;
const DESC_DELAY = 0.6;
const EASE = [0.22, 1, 0.36, 1] as const;

const blurInit = { opacity: 0, y: 20, filter: 'blur(12px)' };
const blurAnim = { opacity: 1, y: 0, filter: 'blur(0px)' };

// Single founder card. The blurred photo is its own absolutely-positioned layer
// so the text on top stays sharp (CSS filter:blur cascades to all descendants
// when applied to the same element holding the text).
function FounderCard({ founder, variant }: { founder: Founder; variant: 'hero' | 'half' }) {
	const ref = useRef<HTMLDivElement>(null);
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
			{ threshold: 0.3 },
		);
		obs.observe(el);
		return () => obs.disconnect();
	}, []);

	return (
		<div
			ref={ref}
			className={`${classes.card} ${variant === 'hero' ? classes.cardHero : classes.cardHalf}`}
		>
			<div
				className={classes.photo}
				style={{ backgroundImage: `url('${founder.image}')` }}
				aria-hidden
			/>
			<div className={classes.overlay} aria-hidden />
			<div className={classes.content}>
				<motion.span
					className={classes.role}
					initial={blurInit}
					animate={inView ? blurAnim : blurInit}
					transition={{ delay: ROLE_DELAY, duration: ENTER_DURATION, ease: EASE }}
				>
					{founder.role}
				</motion.span>
				<motion.h2
					className={classes.name}
					initial={blurInit}
					animate={inView ? blurAnim : blurInit}
					transition={{ delay: NAME_DELAY, duration: ENTER_DURATION, ease: EASE }}
				>
					{founder.name}
				</motion.h2>
				<motion.p
					className={classes.description}
					initial={blurInit}
					animate={inView ? blurAnim : blurInit}
					transition={{ delay: DESC_DELAY, duration: ENTER_DURATION, ease: EASE }}
				>
					{founder.description}
				</motion.p>
			</div>
		</div>
	);
}

export function FoundersSection() {
	return (
		<section className={classes.section}>
			<FounderCard founder={FOUNDERS.hero} variant="hero" />
			<div className={classes.row}>
				<FounderCard founder={FOUNDERS.left} variant="half" />
				<FounderCard founder={FOUNDERS.right} variant="half" />
			</div>
		</section>
	);
}
