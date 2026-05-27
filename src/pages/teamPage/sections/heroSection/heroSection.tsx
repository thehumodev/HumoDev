import { motion } from 'framer-motion';
import { Fragment } from 'react';
import classes from './heroSection.module.scss';

type Props = { isActive?: boolean; hasBeenSeen?: boolean };

// Title animates word-by-word: "Three" → "Founders," then a deliberate breath
// before "one Vision" lands. The phrase gap (extraGapBefore on "one") is
// what splits the title into two distinct phrases the eye can register.
// The comma stays attached to "Founders," in the split so the punctuation
// reads naturally with the first phrase.
type Word = { text: string; extraGapBefore?: number };

const TITLE_WORDS: Word[] = [
	{ text: 'Three' },
	{ text: 'Founders,' },
	{ text: 'one', extraGapBefore: 0.425 },
	{ text: 'Vision' },
];

// Eyebrow splits into two staggered spans — "TEAM" (label, grey) then
// "HUMO" (bold, white) — matching the about / services hero pattern. HUMO
// follows TEAM by ~0.25s so the two read as one phrase with a small beat.
const TEAM_DELAY = 0.2;
const HUMO_DELAY = 0.325;
const EYEBROW_DURATION = 0.35;

const TITLE_FIRST_DELAY = 0.45;
const WORD_STAGGER = 0.11;
const WORD_DURATION = 0.45;
const FADE_OUT_DURATION = 0.125;
const EASE = [0.22, 1, 0.36, 1] as const;

// Cumulative delay for each title word — a word's delay is the previous word's
// delay + WORD_STAGGER + any phrase-level gap (for the breath between
// "Founders," and "one").
const TITLE_WORD_DELAYS: number[] = TITLE_WORDS.reduce<number[]>((acc, word, i) => {
	if (i === 0) {
		acc.push(TITLE_FIRST_DELAY);
	} else {
		acc.push(acc[i - 1] + WORD_STAGGER + (word.extraGapBefore ?? 0));
	}
	return acc;
}, []);

const blurInit = { opacity: 0, y: 20, filter: 'blur(12px)' };
const blurAnim = { opacity: 1, y: 0, filter: 'blur(0px)' };

export function HeroSection({ isActive = false, hasBeenSeen = false }: Props) {
	return (
		<section className={classes.hero}>
			<div className={classes.content}>
				<div className={classes.eyebrow}>
					<motion.span
						className={classes.eyebrowLabel}
						initial={blurInit}
						animate={isActive ? blurAnim : blurInit}
						transition={hasBeenSeen ? { duration: 0 } : {
							delay: isActive ? TEAM_DELAY : 0,
							duration: isActive ? EYEBROW_DURATION : FADE_OUT_DURATION,
							ease: EASE,
						}}
					>
						Team
					</motion.span>
					<motion.span
						className={classes.eyebrowBold}
						initial={blurInit}
						animate={isActive ? blurAnim : blurInit}
						transition={hasBeenSeen ? { duration: 0 } : {
							delay: isActive ? HUMO_DELAY : 0,
							duration: isActive ? EYEBROW_DURATION : FADE_OUT_DURATION,
							ease: EASE,
						}}
					>
						HUMO
					</motion.span>
				</div>
				<h1 className={classes.heading}>
					{TITLE_WORDS.map((word, i) => (
						// Space is a plain text node OUTSIDE the inline-block motion.span —
						// whitespace inside an inline-block collapses against its edges and
						// doesn't separate adjacent inline-blocks visually.
						<Fragment key={i}>
							<motion.span
								className={classes.word}
								initial={blurInit}
								animate={isActive ? blurAnim : blurInit}
								transition={hasBeenSeen ? { duration: 0 } : {
									delay: isActive ? TITLE_WORD_DELAYS[i] : 0,
									duration: isActive ? WORD_DURATION : FADE_OUT_DURATION,
									ease: EASE,
								}}
							>
								{word.text}
							</motion.span>
							{i < TITLE_WORDS.length - 1 ? ' ' : ''}
						</Fragment>
					))}
				</h1>
			</div>
		</section>
	);
}
