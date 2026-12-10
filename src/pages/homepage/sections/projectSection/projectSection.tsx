import { motion } from 'framer-motion';
import { MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCaseStudy } from '@/content/work';
import classes from './projectSection.module.scss';

type Props = { isActive?: boolean; hasBeenSeen?: boolean };

export const PROJECT_GRADIENT = 'radial-gradient(93.36% 131.01% at 50% 93.42%, #160FFD 1.14%, #D0CFFE 100%)';

const EYEBROW_DELAY = 0.15;
const HEADING_DELAY = 0.35;
const DESCRIPTION_DELAY = 0.75;
const CTA_DELAY = 0.95;
const MAC_DELAY = 1.1;
const FADE_OUT_DURATION = 0.125;

const CASE_STUDY_PATH = '/work/ayaans-motion-academy';
const SUMMARY = getCaseStudy('ayaans-motion-academy')?.summary;

const ArrowIcon = () => (
	<svg width="4" height="7" viewBox="0 0 4 7" fill="none" xmlns="http://www.w3.org/2000/svg">
		<path d="M0.5 0.5L3 3.5L0.5 6.5" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);

export const ProjectSection = ({ isActive = false, hasBeenSeen = false }: Props) => {
	const navigate = useNavigate();
	// Real href for new-tab opens; plain left-clicks stay in the SPA.
	const openCaseStudy = (e: MouseEvent<HTMLAnchorElement>) => {
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		e.preventDefault();
		navigate(CASE_STUDY_PATH);
	};

	return (
		<div className={classes.mainContainer}>
			<div className={classes.gradient} style={{ background: PROJECT_GRADIENT }} />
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
					<span>Projects</span>
					<span className={classes.eyebrowBold}>HUMO</span>
				</motion.div>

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
					<span className={classes.headingLine}>Ayaan's</span>
					<span className={classes.headingLine}>Motion Academy</span>
				</motion.h2>

				<motion.p
					className={classes.description}
					initial={{ opacity: 0 }}
					animate={{ opacity: isActive ? 1 : 0 }}
					transition={hasBeenSeen ? { duration: 0 } : {
						duration: isActive ? 0.25 : FADE_OUT_DURATION,
						delay: isActive ? DESCRIPTION_DELAY : 0,
						ease: 'easeOut',
					}}
				>
					{SUMMARY}
				</motion.p>

				<motion.a
					href={CASE_STUDY_PATH}
					onClick={openCaseStudy}
					className={classes.cta}
					initial={{ opacity: 0, y: 10 }}
					animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 10 }}
					transition={hasBeenSeen ? { duration: 0 } : {
						duration: isActive ? 0.25 : FADE_OUT_DURATION,
						delay: isActive ? CTA_DELAY : 0,
						ease: 'easeOut',
					}}
				>
					<span className={classes.ctaLabel}>Read the case study</span>
					<span className={classes.ctaArrow}>
						<ArrowIcon />
					</span>
				</motion.a>

				<motion.picture
					className={classes.frame}
					initial={{ opacity: 0, y: 40 }}
					animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 40 }}
					transition={hasBeenSeen ? { duration: 0 } : {
						duration: isActive ? 0.4 : FADE_OUT_DURATION,
						delay: isActive ? MAC_DELAY : 0,
						ease: 'easeOut',
					}}
				>
					<source media="(max-width: 640px)" srcSet="/assets/images/iPhoneFrame.png" />
					<img src="/assets/images/macFrame.webp" alt="Ayaan's Motion Academy website" className={classes.frameImage} />
				</motion.picture>
			</div>
		</div>
	);
};
