import { Button, Typography } from '@/components';
import { motion } from 'framer-motion';
import { useOpenContact } from '@/hooks';
import classes from './heroSection.module.scss';

const fadeUp = {
	initial: { opacity: 0, y: 20 },
	animate: { opacity: 1, y: 0 },
};

type Props = { hasBeenSeen?: boolean };

export function HeroSection({ hasBeenSeen = false }: Props) {
	const openContact = useOpenContact();
	return (
		<div className={classes.mainContainer}>
			<div className={classes.headerContainer}>
				{/* The page's <h1>: search engines and screen readers read the
				    headline as "Build forward, together." */}
				<h1 className={classes.textContainer}>
					{/* "Build forward," group — kept together on row 1 at the wrap
					    breakpoint via this wrapper. Without it, flex-basis tricks on
					    "together." were causing each word to wrap to its own row. */}
					<span className={classes.titleRow}>
						<motion.span
							className={`${classes.mainText} ${classes.buildText}`}
							style={{ paddingRight: '12px', transition: 'none' }}
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={hasBeenSeen ? { duration: 0 } : { duration: 0.25, ease: 'linear', delay: 0.1 }}
						>
							Build
						</motion.span>
						<motion.span
							className={`${classes.mainText} ${classes.forwardText}`}
							style={{ transition: 'none' }}
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={hasBeenSeen ? { duration: 0 } : { duration: 0.25, ease: 'linear', delay: 0.4 }}
						>
							<span> fo</span>
							<span style={{ paddingRight: '4px' }}>r</span>
							ward,
						</motion.span>
					</span>
					<motion.span
						className={classes.secondaryText}
						style={{ transition: 'none' }}
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={hasBeenSeen ? { duration: 0 } : { duration: 0.5, ease: 'linear', delay: 0.75 }}
					>
						together.
					</motion.span>
				</h1>
				<motion.div
					className={classes.subTextContainer}
					style={{ transition: 'none' }}
					initial={fadeUp.initial}
					animate={fadeUp.animate}
					transition={hasBeenSeen ? { duration: 0 } : { duration: 0.25, ease: 'linear', delay: 1.75 }}
				>
					<Typography className={classes.subText} size="md" type="body" variant="primary" weight="regular">
						We work together with businesses (of all sizes), to help them thrive with tailored digital solutions.
					</Typography>
				</motion.div>
				<motion.div
					style={{ transition: 'none' }}
					initial={fadeUp.initial}
					animate={fadeUp.animate}
					transition={hasBeenSeen ? { duration: 0 } : { duration: 0.25, ease: 'linear', delay: 1.75 }}
				>
					<Button variant="primary" size="md" className={classes.button} onClick={openContact}>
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
					transition={hasBeenSeen ? { duration: 0 } : { duration: 1, ease: 'easeOut', delay: 0.75 }}
				/>
				<motion.img
					src="/assets/images/rightHand.webp"
					alt="Right hand"
					className={classes.handImage}
					initial={{ x: '50vw', rotate: -45 }}
					animate={{ x: 0, rotate: 0 }}
					transition={hasBeenSeen ? { duration: 0 } : { duration: 1, ease: 'easeOut', delay: 0.75 }}
				/>
			</div>
		</div>
	);
}
