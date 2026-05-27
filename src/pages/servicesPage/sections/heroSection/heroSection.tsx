import { motion } from 'framer-motion';
import classes from './heroSection.module.scss';

type Props = { isActive?: boolean; hasBeenSeen?: boolean };

// Entrance: eyebrow (Services then HUMO) → phrase1 (From, idea, to, impact,
// each staggered) → short pause → together.
const SERVICES_DELAY = 0.075;
const HUMO_DELAY = 0.25;
const PHRASE1_START = 0.5;
const WORD_STAGGER = 0.11;
const TOGETHER_GAP = 0.25; // breath after "impact," before "together."

const EYEBROW_DURATION = 0.275;
const WORD_DURATION = 0.45;
const EASE = [0.22, 1, 0.36, 1] as const;

const init = { opacity: 0, y: 24, filter: 'blur(12px)' };
const anim = { opacity: 1, y: 0, filter: 'blur(0px)' };

type Word = { text: string; breakAfter?: boolean };

const PHRASE1: Word[] = [
	{ text: 'From' },
	{ text: 'ideas' },
	// breakAfter: hard line break after "to" so the wrap pattern
	// ("From ideas to" / "impact, together.") is enforced structurally at
	// every viewport, independent of font-size or max-width tuning.
	{ text: 'to', breakAfter: true },
	{ text: 'impact,' },
];

// Index after the last phrase1 word determines where "together" sits in the stagger.
const TOGETHER_DELAY = PHRASE1_START + (PHRASE1.length - 1) * WORD_STAGGER + TOGETHER_GAP;

export function HeroSection({ isActive = true, hasBeenSeen = false }: Props) {
	return (
		<section className={classes.hero}>
			<div className={classes.eyebrow}>
				<motion.span
					className={classes.eyebrowLabel}
					initial={init}
					animate={isActive ? anim : init}
					transition={hasBeenSeen ? { duration: 0 } : { delay: SERVICES_DELAY, duration: EYEBROW_DURATION, ease: EASE }}
				>
					Services
				</motion.span>
				<motion.span
					className={classes.eyebrowBold}
					initial={init}
					animate={isActive ? anim : init}
					transition={hasBeenSeen ? { duration: 0 } : { delay: HUMO_DELAY, duration: EYEBROW_DURATION, ease: EASE }}
				>
					HUMO
				</motion.span>
			</div>

			<h1 className={classes.heading}>
				{PHRASE1.map((word, i) => (
					<span key={i}>
						<motion.span
							className={classes.word}
							initial={init}
							animate={isActive ? anim : init}
							transition={hasBeenSeen ? { duration: 0 } : {
								delay: PHRASE1_START + i * WORD_STAGGER,
								duration: WORD_DURATION,
								ease: EASE,
							}}
						>
							{word.text}
						</motion.span>
						{word.breakAfter ? <br /> : i < PHRASE1.length - 1 ? ' ' : ''}
					</span>
				))}
				{' '}
				<motion.span
					className={`${classes.word} ${classes.italic}`}
					initial={init}
					animate={isActive ? anim : init}
					transition={hasBeenSeen ? { duration: 0 } : { delay: TOGETHER_DELAY, duration: WORD_DURATION, ease: EASE }}
				>
					together.
				</motion.span>
			</h1>
		</section>
	);
}
