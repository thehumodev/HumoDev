import { motion } from 'framer-motion';
import classes from './heroSection.module.scss';

// Sequence: About → HUMO → Built → with → (pause) → Purpose → subtext.
const ABOUT_DELAY = 0.075;
const HUMO_DELAY = 0.25;
const BUILT_DELAY = 0.525;
const WITH_DELAY = 0.75;
const PURPOSE_DELAY = 1.15;
const SUBTEXT_DELAY = 1.5;

const WORD_DURATION = 0.5;
const EYEBROW_DURATION = 0.4;
const SUBTEXT_DURATION = 0.425;
const EASE = [0.22, 1, 0.36, 1] as const;

const blurInit = { opacity: 0, y: 20, filter: 'blur(12px)' };
const blurAnim = { opacity: 1, y: 0, filter: 'blur(0px)' };

export function HeroSection() {
	return (
		<section className={classes.hero}>
			<div className={classes.content}>
				<div className={classes.eyebrow}>
					<motion.span
						className={classes.eyebrowLabel}
						initial={blurInit}
						animate={blurAnim}
						transition={{ delay: ABOUT_DELAY, duration: EYEBROW_DURATION, ease: EASE }}
					>
						About
					</motion.span>
					<motion.span
						className={classes.eyebrowBold}
						initial={blurInit}
						animate={blurAnim}
						transition={{ delay: HUMO_DELAY, duration: EYEBROW_DURATION, ease: EASE }}
					>
						HUMO
					</motion.span>
				</div>

				<h1 className={classes.heading}>
					<motion.span
						className={classes.word}
						initial={blurInit}
						animate={blurAnim}
						transition={{ delay: BUILT_DELAY, duration: WORD_DURATION, ease: EASE }}
					>
						Built
					</motion.span>
					{' '}
					<motion.span
						className={classes.word}
						initial={blurInit}
						animate={blurAnim}
						transition={{ delay: WITH_DELAY, duration: WORD_DURATION, ease: EASE }}
					>
						with
					</motion.span>
					{' '}
					<motion.span
						className={`${classes.word} ${classes.italic}`}
						initial={blurInit}
						animate={blurAnim}
						transition={{ delay: PURPOSE_DELAY, duration: WORD_DURATION, ease: EASE }}
					>
						Purpose
					</motion.span>
				</h1>

				<motion.p
					className={classes.subtext}
					initial={blurInit}
					animate={blurAnim}
					transition={{ delay: SUBTEXT_DELAY, duration: SUBTEXT_DURATION, ease: EASE }}
				>
					From idea to impact, we craft digital experiences where design, technology, and strategy
					work as one.
				</motion.p>
			</div>
		</section>
	);
}
