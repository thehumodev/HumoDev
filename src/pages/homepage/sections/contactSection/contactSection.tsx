import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components';
import { useOpenContact } from '@/hooks';
import classes from './contactSection.module.scss';

type Props = { isActive?: boolean; hasBeenSeen?: boolean };

const EYEBROW_DELAY = 0.15;
const HEADING_DELAY = 0.3;
const SUBTEXT_DELAY = 0.55;
const BUTTON_DELAY = 0.75;
const FADE_OUT_DURATION = 0.125;

export const ContactSection = ({ isActive = false, hasBeenSeen = false }: Props) => {
	// Swap the CTA from md → sm at ≤600px so the button visually shrinks
	// alongside the card's other text without needing extra CSS overrides.
	const [buttonSize, setButtonSize] = useState<'md' | 'sm'>(
		typeof window !== 'undefined' && window.innerWidth <= 600 ? 'sm' : 'md',
	);
	const openContact = useOpenContact();
	useEffect(() => {
		const onResize = () => setButtonSize(window.innerWidth <= 600 ? 'sm' : 'md');
		window.addEventListener('resize', onResize);
		return () => window.removeEventListener('resize', onResize);
	}, []);

	return (
		<div className={classes.mainContainer}>
			<motion.div
				className={classes.card}
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
				transition={hasBeenSeen ? { duration: 0 } : {
					duration: isActive ? 0.35 : FADE_OUT_DURATION,
					delay: isActive ? 0.05 : 0,
					ease: 'easeOut',
				}}
			>
				<img
					src="/assets/images/contactBg.png"
					alt=""
					aria-hidden
					className={classes.gridBg}
				/>

				<div className={classes.content}>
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
						<span className={classes.eyebrowLabel}>Contact</span>
						<span className={classes.eyebrowBold}>HUMO</span>
					</motion.div>

					<div className={classes.textColumn}>
						<div className={classes.textGroup}>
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
								Ready to turn your vision into reality?
							</motion.h2>
							<motion.p
								className={classes.subtext}
								initial={{ opacity: 0 }}
								animate={{ opacity: isActive ? 1 : 0 }}
								transition={hasBeenSeen ? { duration: 0 } : {
									duration: isActive ? 0.25 : FADE_OUT_DURATION,
									delay: isActive ? SUBTEXT_DELAY : 0,
									ease: 'easeOut',
								}}
							>
								We'd love to hear about your project and explore how we can help you scale with purpose.
							</motion.p>
						</div>
						<motion.div
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 10 }}
							transition={hasBeenSeen ? { duration: 0 } : {
								duration: isActive ? 0.25 : FADE_OUT_DURATION,
								delay: isActive ? BUTTON_DELAY : 0,
								ease: 'easeOut',
							}}
						>
							<Button size={buttonSize} variant="pop-up" className={classes.ctaButton} onClick={openContact}>
								Let's Talk
							</Button>
						</motion.div>
					</div>
				</div>
			</motion.div>
		</div>
	);
};
