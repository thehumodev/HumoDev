import { motion } from 'framer-motion';
import { Button } from '@/components';
import classes from './serviceItemSection.module.scss';

type Props = {
	label: string;
	title: string;
	subtext: string;
	buttonLabel: string;
	gradient: string;
	/** Whether this section's text is the currently active one (drives text animations). */
	isActive?: boolean;
	/** Whether this section's gradient should be fully revealed (crossfade opacity). */
	isGradientExpanded?: boolean;
	/** Fires when the CTA button is clicked. Typically navigates to the service's detail page. */
	onButtonClick?: () => void;
};

const GRADIENT_DELAY = 0.3;
const GRADIENT_DURATION = 1;
const LABEL_DELAY = 1.3;
const TITLE_DELAY = 1.7;
const SUBTEXT_DELAY = 2.4;
const BUTTON_DELAY = 2.9;
const FADE_OUT_DURATION = 0.25;

export const ServiceItemSection = ({
	label,
	title,
	subtext,
	buttonLabel,
	gradient,
	isActive = false,
	isGradientExpanded = false,
	onButtonClick,
}: Props) => {
	return (
		<div className={classes.mainContainer}>
			<motion.div
				className={classes.gradient}
				style={{ background: gradient }}
				initial={{ opacity: 0 }}
				animate={{ opacity: isGradientExpanded ? 1 : 0 }}
				transition={{
					duration: GRADIENT_DURATION,
					delay: isGradientExpanded ? GRADIENT_DELAY : 0,
					ease: 'easeOut',
				}}
			/>
			<div className={classes.content}>
				<div className={classes.textGroup}>
					<motion.span
						className={classes.label}
						initial={{ opacity: 0 }}
						animate={{ opacity: isActive ? 1 : 0 }}
						transition={{
							duration: isActive ? 0.4 : FADE_OUT_DURATION,
							delay: isActive ? LABEL_DELAY : 0,
							ease: 'easeOut',
						}}
					>
						{label}
					</motion.span>
					<motion.h2
						className={classes.title}
						initial={{ opacity: 0, y: 20, filter: 'blur(12px)' }}
						animate={{
							opacity: isActive ? 1 : 0,
							y: isActive ? 0 : 20,
							filter: isActive ? 'blur(0px)' : 'blur(12px)',
						}}
						transition={{
							duration: isActive ? 0.8 : FADE_OUT_DURATION,
							delay: isActive ? TITLE_DELAY : 0,
							ease: 'easeOut',
						}}
					>
						{title}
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
						{subtext}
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
					<Button size="md" variant="pop-up" className={classes.exploreButton} onClick={onButtonClick}>
						{buttonLabel}
					</Button>
				</motion.div>
			</div>
		</div>
	);
};
