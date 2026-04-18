import { motion } from 'framer-motion';
import { Button } from '@/components';
import classes from './contactSection.module.scss';

type Props = { isActive?: boolean };

const EYEBROW_DELAY = 0.3;
const HEADING_DELAY = 0.6;
const SUBTEXT_DELAY = 1.1;
const BUTTON_DELAY = 1.5;
const FADE_OUT_DURATION = 0.25;

export const ContactSection = ({ isActive = false }: Props) => {
	return (
		<div className={classes.mainContainer}>
			<motion.div
				className={classes.card}
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
				transition={{
					duration: isActive ? 0.7 : FADE_OUT_DURATION,
					delay: isActive ? 0.1 : 0,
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
						transition={{
							duration: isActive ? 0.4 : FADE_OUT_DURATION,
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
								transition={{
									duration: isActive ? 0.8 : FADE_OUT_DURATION,
									delay: isActive ? HEADING_DELAY : 0,
									ease: 'easeOut',
								}}
							>
								Ready to turn your
								<br />
								vision into reality?
							</motion.h2>
							<motion.p
								className={classes.subtext}
								initial={{ opacity: 0 }}
								animate={{ opacity: isActive ? 1 : 0 }}
								transition={{
									duration: isActive ? 0.5 : FADE_OUT_DURATION,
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
							transition={{
								duration: isActive ? 0.5 : FADE_OUT_DURATION,
								delay: isActive ? BUTTON_DELAY : 0,
								ease: 'easeOut',
							}}
						>
							<Button size="md" variant="pop-up" className={classes.ctaButton}>
								Let's Talk
							</Button>
						</motion.div>
					</div>
				</div>
			</motion.div>
		</div>
	);
};
