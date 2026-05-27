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
	/** When true, transitions snap to final state instantly (used on re-activation). */
	hasBeenSeen?: boolean;
	/** Fires when the CTA button is clicked. Typically navigates to the service's detail page. */
	onButtonClick?: () => void;
};

const GRADIENT_DELAY = 0.15;
const GRADIENT_DURATION = 0.5;
const LABEL_DELAY = 0.65;
const TITLE_DELAY = 0.85;
const SUBTEXT_DELAY = 1.2;
const BUTTON_DELAY = 1.45;
const FADE_OUT_DURATION = 0.125;

export const ServiceItemSection = ({
	label,
	title,
	subtext,
	buttonLabel,
	gradient,
	isActive = false,
	isGradientExpanded = false,
	hasBeenSeen = false,
	onButtonClick,
}: Props) => {
	return (
		<div className={classes.mainContainer}>
			<motion.div
				className={classes.gradient}
				style={{ background: gradient }}
				initial={{ opacity: 0 }}
				animate={{ opacity: isGradientExpanded ? 1 : 0 }}
				transition={hasBeenSeen ? { duration: 0 } : {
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
						transition={hasBeenSeen ? { duration: 0 } : {
							duration: isActive ? 0.2 : FADE_OUT_DURATION,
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
						transition={hasBeenSeen ? { duration: 0 } : {
							duration: isActive ? 0.4 : FADE_OUT_DURATION,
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
						transition={hasBeenSeen ? { duration: 0 } : {
							duration: isActive ? 0.25 : FADE_OUT_DURATION,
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
					transition={hasBeenSeen ? { duration: 0 } : {
						duration: isActive ? 0.25 : FADE_OUT_DURATION,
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
