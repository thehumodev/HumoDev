import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import classes from './meetTheTeamSection.module.scss';

type Props = {
	isActive?: boolean;
	hasBeenSeen?: boolean;
	/**
	 * Phone layout: show only this founder (one per screen) instead of the row
	 * of three. The homepage steps it 0 → TEAM_MEMBER_COUNT - 1 on scroll/swipe
	 * before moving on to the next section. Undefined = all three side by side.
	 */
	singleIndex?: number;
};

type Member = { name: string; role: string; image: string };

const MEMBERS: Member[] = [
	{ name: 'Umar Quasim', role: 'Co-Founder and CEO', image: '/assets/images/umarQasim.webp' },
	{ name: 'Omar Khan', role: 'Co-Founder and COO', image: '/assets/images/omarKhan.webp' },
	{ name: 'Mayank Kumar', role: 'Co-Founder and CTO', image: '/assets/images/mayankKumar.webp' },
];

export const TEAM_MEMBER_COUNT = MEMBERS.length;

const CARD_OVERLAY = 'linear-gradient(180deg, rgba(0, 0, 0, 0) 69.08%, rgba(0, 0, 0, 0.62) 100%)';

const EYEBROW_DELAY = 0.15;
const HEADING_DELAY = 0.35;
// Images fade in one by one first…
const IMAGES_BASE_DELAY = 0.65;
const IMAGE_STAGGER = 0.1;
const IMAGE_DURATION = 0.3;
// …then the name/role text blocks follow in the same left→right order.
const TEXT_BASE_DELAY = 1.05;
const TEXT_STAGGER = 0.075;
const TEXT_DURATION = 0.25;
const FADE_OUT_DURATION = 0.125;
// Phone one-founder-per-screen: swap between founders. Exit + enter must fit
// inside the homepage's TEAM_STEP_LOCK_MS so input unlocks once it settles.
const SWAP_OUT_DURATION = 0.18;
const SWAP_IN_DURATION = 0.3;
const SWAP_TEXT_DELAY = 0.08;

export const MeetTheTeamSection = ({ isActive = false, hasBeenSeen = false, singleIndex }: Props) => {
	const single = singleIndex !== undefined;
	// Arriving at the section plays the full entrance cascade. Once it is
	// already on screen, a founder swap (new singleIndex while active) plays a
	// short crossfade instead. Cards already on screen are unaffected: framer
	// only re-runs an animation when its target changes, not its transition.
	const wasActiveRef = useRef(false);
	const swapping = single && isActive && wasActiveRef.current;
	useEffect(() => {
		wasActiveRef.current = isActive;
	});

	const shown = single
		? [{ member: MEMBERS[singleIndex], order: 0 }]
		: MEMBERS.map((member, order) => ({ member, order }));

	const imageTransition = (order: number) =>
		hasBeenSeen
			? { duration: 0 }
			: swapping
				? { duration: SWAP_IN_DURATION, ease: 'easeOut' }
				: {
						duration: isActive ? IMAGE_DURATION : FADE_OUT_DURATION,
						delay: isActive ? IMAGES_BASE_DELAY + order * IMAGE_STAGGER : 0,
						ease: 'easeOut',
					};

	const textTransition = (order: number) =>
		hasBeenSeen
			? { duration: 0 }
			: swapping
				? { duration: SWAP_IN_DURATION, delay: SWAP_TEXT_DELAY, ease: 'easeOut' }
				: {
						duration: isActive ? TEXT_DURATION : FADE_OUT_DURATION,
						delay: isActive ? TEXT_BASE_DELAY + order * TEXT_STAGGER : 0,
						ease: 'easeOut',
					};

	const cards = shown.map(({ member: m, order }) => (
		<motion.div
			key={m.name}
			className={classes.card}
			// Only the phone swap uses the card-level exit; in the row layout the
			// cards never unmount.
			exit={{ opacity: 0, y: -12, transition: { duration: SWAP_OUT_DURATION, ease: 'easeIn' } }}
		>
			<motion.div
				className={classes.cardImage}
				style={{ backgroundImage: `${CARD_OVERLAY}, url('${m.image}')` }}
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
				transition={imageTransition(order)}
			/>
			<motion.div
				className={classes.cardMeta}
				initial={{ opacity: 0, y: 10 }}
				animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 10 }}
				transition={textTransition(order)}
			>
				<p className={classes.cardName}>{m.name}</p>
				<p className={classes.cardRole}>{m.role}</p>
			</motion.div>
		</motion.div>
	));

	return (
		<div className={`${classes.mainContainer} ${single ? classes.single : ''}`}>
			<div className={classes.header}>
				<motion.div
					className={classes.eyebrow}
					initial={{ opacity: 0 }}
					animate={{ opacity: isActive ? 1 : 0 }}
					transition={hasBeenSeen ? { duration: 0 } : {
						duration: isActive ? 0.2 : FADE_OUT_DURATION,
						delay: isActive ? EYEBROW_DELAY : 0,
						ease: 'easeOut',
					}}
				>
					<span className={classes.eyebrowLabel}>Team</span>
					<span className={classes.eyebrowBold}>HUMO</span>
				</motion.div>
				<motion.h2
					className={classes.heading}
					initial={{ opacity: 0, y: 20, filter: 'blur(12px)' }}
					animate={{
						opacity: isActive ? 1 : 0,
						y: isActive ? 0 : 20,
						filter: isActive ? 'blur(0px)' : 'blur(12px)',
					}}
					transition={hasBeenSeen ? { duration: 0 } : {
						duration: isActive ? 0.4 : FADE_OUT_DURATION,
						delay: isActive ? HEADING_DELAY : 0,
						ease: 'easeOut',
					}}
				>
					The <span className={classes.italic}>F</span>ounding team
				</motion.h2>
			</div>
			<div className={classes.cardsRow}>
				{single ? (
					<AnimatePresence mode="wait" initial={false}>
						{cards}
					</AnimatePresence>
				) : (
					cards
				)}
			</div>
			{single && (
				// Position within the three founders — tells a phone user there is
				// more to swipe through before the section moves on.
				<motion.div
					className={classes.stepDots}
					aria-hidden="true"
					initial={{ opacity: 0 }}
					animate={{ opacity: isActive ? 1 : 0 }}
					transition={hasBeenSeen ? { duration: 0 } : {
						duration: isActive ? TEXT_DURATION : FADE_OUT_DURATION,
						delay: isActive && !swapping ? TEXT_BASE_DELAY : 0,
						ease: 'easeOut',
					}}
				>
					{MEMBERS.map((m, i) => (
						<span key={m.name} className={`${classes.stepDot} ${i === singleIndex ? classes.stepDotActive : ''}`} />
					))}
				</motion.div>
			)}
		</div>
	);
};
