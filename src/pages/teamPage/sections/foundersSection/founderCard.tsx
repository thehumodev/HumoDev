import { motion } from 'framer-motion';
import classes from './foundersSection.module.scss';

export type Founder = {
	role: string;
	name: string;
	description: string;
	/** Desktop / wide-viewport photo (≥768px). */
	image: string;
	/** Mobile / narrow-viewport photo (≤768px) — typically a portrait crop of
	 *  the same photo. Falls back to `image` if omitted. */
	imageMobile?: string;
	/** Optional LinkedIn URL — when present, a small "LINKEDIN ↗" link
	 *  renders in the card's top-left. */
	linkedin?: string;
};

type Props = {
	founder: Founder;
	/** `hero` = wide landscape card spanning full viewport width (UQ alone).
	 *  `half` = portrait-shaped card sitting next to its sibling (OK / MKP). */
	variant: 'hero' | 'half';
	isActive?: boolean;
	hasBeenSeen?: boolean;
	/** Extra delay added to every animated child — used to stagger right card
	 *  behind left in the OK/MKP pair without changing the per-card cadence. */
	delayOffset?: number;
};

const ENTER_DURATION = 0.5;
const LINKEDIN_DELAY = 0.05;
const ROLE_DELAY = 0.1;
const NAME_DELAY = 0.2;
const DESC_DELAY = 0.3;
const FADE_OUT_DURATION = 0.125;
const EASE = [0.22, 1, 0.36, 1] as const;

const blurInit = { opacity: 0, y: 20, filter: 'blur(12px)' };
const blurAnim = { opacity: 1, y: 0, filter: 'blur(0px)' };

export function FounderCard({ founder, variant, isActive = false, hasBeenSeen = false, delayOffset = 0 }: Props) {
	const transition = (delay: number) =>
		hasBeenSeen
			? { duration: 0 }
			: {
				delay: isActive ? delay + delayOffset : 0,
				duration: isActive ? ENTER_DURATION : FADE_OUT_DURATION,
				ease: EASE,
			};

	return (
		<div className={`${classes.card} ${variant === 'hero' ? classes.cardHero : classes.cardHalf}`}>
			<div
				className={classes.photo}
				// Both desktop and mobile photo URLs are passed as CSS custom
				// properties. The SCSS picks which one to render based on a
				// media query — only the chosen image is actually fetched by
				// the browser since the other variable is set but unused.
				style={{
					'--photo-desktop': `url('${founder.image}')`,
					'--photo-mobile': `url('${founder.imageMobile ?? founder.image}')`,
				} as React.CSSProperties}
				aria-hidden
			/>
			<div className={classes.overlay} aria-hidden />
			{founder.linkedin && (
				<motion.a
					href={founder.linkedin}
					target="_blank"
					rel="noopener noreferrer"
					className={classes.linkedin}
					initial={blurInit}
					animate={isActive ? blurAnim : blurInit}
					transition={transition(LINKEDIN_DELAY)}
				>
					LINKEDIN
					<span className={classes.linkedinArrow} aria-hidden>
						↗
					</span>
				</motion.a>
			)}
			<div className={classes.content}>
				{/* Outer block: role label and name+description sub-block, gap 10px (Figma Frame 301/302/303). */}
				<motion.span
					className={classes.role}
					initial={blurInit}
					animate={isActive ? blurAnim : blurInit}
					transition={transition(ROLE_DELAY)}
				>
					{founder.role}
				</motion.span>
				{/* Inner block: name and description, gap 7px (Figma Frame 245). */}
				<div className={classes.nameDesc}>
					<motion.h2
						className={classes.name}
						initial={blurInit}
						animate={isActive ? blurAnim : blurInit}
						transition={transition(NAME_DELAY)}
					>
						{founder.name}
					</motion.h2>
					<motion.p
						className={classes.description}
						initial={blurInit}
						animate={isActive ? blurAnim : blurInit}
						transition={transition(DESC_DELAY)}
					>
						{founder.description}
					</motion.p>
				</div>
			</div>
		</div>
	);
}
