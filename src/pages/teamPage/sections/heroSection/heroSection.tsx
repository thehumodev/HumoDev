import { motion } from 'framer-motion';
import classes from './heroSection.module.scss';

const EYEBROW_DELAY = 0.4;
const TITLE_DELAY = 0.9;

const EYEBROW_DURATION = 0.7;
const TITLE_DURATION = 1.2;
const EASE = [0.22, 1, 0.36, 1] as const;

const blurInit = { opacity: 0, y: 20, filter: 'blur(12px)' };
const blurAnim = { opacity: 1, y: 0, filter: 'blur(0px)' };

export function HeroSection() {
	return (
		<section className={classes.hero}>
			<div className={classes.content}>
				<motion.span
					className={classes.eyebrow}
					initial={blurInit}
					animate={blurAnim}
					transition={{ delay: EYEBROW_DELAY, duration: EYEBROW_DURATION, ease: EASE }}
				>
					Team
				</motion.span>
				<motion.h1
					className={classes.heading}
					initial={blurInit}
					animate={blurAnim}
					transition={{ delay: TITLE_DELAY, duration: TITLE_DURATION, ease: EASE }}
				>
					Three Founders, one Vision
				</motion.h1>
			</div>
		</section>
	);
}
