import { Button, Typography } from '@/components';
import { motion } from 'framer-motion';
import classes from './heroSection.module.scss';

const fadeUp = {
	initial: { opacity: 0, y: 20 },
	animate: { opacity: 1, y: 0 },
};

export function HeroSection() {
	return (
		<div className={classes.mainContainer}>
			<div className={classes.headerContainer}>
				<div className={classes.textContainer}>
					{/* "Build forward," group — kept together on row 1 at the wrap
					    breakpoint via this wrapper. Without it, flex-basis tricks on
					    "together." were causing each word to wrap to its own row. */}
					<div className={classes.titleRow}>
						<motion.span
							className={`${classes.mainText} ${classes.buildText}`}
							style={{ paddingRight: '12px', transition: 'none' }}
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={{ duration: 0.5, ease: 'linear', delay: 0.2 }}
						>
							Build
						</motion.span>
						<motion.span
							className={`${classes.mainText} ${classes.forwardText}`}
							style={{ transition: 'none' }}
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={{ duration: 0.5, ease: 'linear', delay: 0.8 }}
						>
							<span> fo</span>
							<span style={{ paddingRight: '4px' }}>r</span>
							ward,
						</motion.span>
					</div>
					<motion.span
						className={classes.secondaryText}
						style={{ transition: 'none' }}
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ duration: 1, ease: 'linear', delay: 1.5 }}
					>
						together.
					</motion.span>
				</div>
				<motion.div
					className={classes.subTextContainer}
					style={{ transition: 'none' }}
					initial={fadeUp.initial}
					animate={fadeUp.animate}
					transition={{ duration: 0.5, ease: 'linear', delay: 3.5 }}
				>
					<Typography className={classes.subText} size="md" type="body" variant="primary" weight="regular">
						We work together with businesses (of all sizes), to help them thrive with tailored digital solutions.
					</Typography>
				</motion.div>
				<motion.div
					style={{ transition: 'none' }}
					initial={fadeUp.initial}
					animate={fadeUp.animate}
					transition={{ duration: 0.5, ease: 'linear', delay: 3.5 }}
				>
					<Button variant="primary" size="md" className={classes.button}>
						Build Now
					</Button>
				</motion.div>
			</div>
			<div className={classes.handsContainer}>
				<motion.img
					src="/assets/images/leftHand.webp"
					alt="Left hand"
					className={`${classes.handImage} ${classes.leftHand}`}
					initial={{ x: '-50vw', rotate: 45 }}
					animate={{ x: 0, rotate: 0 }}
					transition={{ duration: 2, ease: 'easeOut', delay: 1.5 }}
				/>
				<motion.img
					src="/assets/images/rightHand.webp"
					alt="Right hand"
					className={classes.handImage}
					initial={{ x: '50vw', rotate: -45 }}
					animate={{ x: 0, rotate: 0 }}
					transition={{ duration: 2, ease: 'easeOut', delay: 1.5 }}
				/>
			</div>
		</div>
	);
}
