import { motion } from 'framer-motion';
import classes from './projectSection.module.scss';

type Props = { isActive?: boolean };

export const PROJECT_GRADIENT = 'radial-gradient(93.36% 131.01% at 50% 93.42%, #160FFD 1.14%, #D0CFFE 100%)';

const EYEBROW_DELAY = 0.3;
const HEADING_DELAY = 0.7;
const DESCRIPTION_DELAY = 1.5;
const CTA_DELAY = 1.9;
const MAC_DELAY = 2.2;
const FADE_OUT_DURATION = 0.25;

const MediumLogo = () => (
	<img src="/assets/images/mediumLogo.webp" alt="Medium" className={classes.mediumLogo} />
);

const ArrowIcon = () => (
	<svg width="4" height="7" viewBox="0 0 4 7" fill="none" xmlns="http://www.w3.org/2000/svg">
		<path d="M0.5 0.5L3 3.5L0.5 6.5" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);

export const ProjectSection = ({ isActive = false }: Props) => {
	return (
		<div className={classes.mainContainer}>
			<div className={classes.gradient} style={{ background: PROJECT_GRADIENT }} />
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
					transition={{
						duration: isActive ? 0.8 : FADE_OUT_DURATION,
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
					transition={{
						duration: isActive ? 0.5 : FADE_OUT_DURATION,
						delay: isActive ? DESCRIPTION_DELAY : 0,
						ease: 'easeOut',
					}}
				>
					<span className={classes.descriptionLine}>The website we created for the academy features</span>
					<span className={classes.descriptionLine}>vibrant visuals and an engaging design that reflects</span>
					<span className={classes.descriptionLine}>the academy's dynamic approach to education.</span>
				</motion.p>

				<motion.a
					href="#"
					className={classes.cta}
					initial={{ opacity: 0, y: 10 }}
					animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 10 }}
					transition={{
						duration: isActive ? 0.5 : FADE_OUT_DURATION,
						delay: isActive ? CTA_DELAY : 0,
						ease: 'easeOut',
					}}
				>
					<MediumLogo />
					<span className={classes.ctaLabel}>Read Case study on Medium</span>
					<span className={classes.ctaArrow}>
						<ArrowIcon />
					</span>
				</motion.a>

				<motion.img
					src="/assets/images/macFrame.webp"
					alt="Ayaan's Motion Academy website"
					className={classes.macFrame}
					initial={{ opacity: 0, y: 40 }}
					animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 40 }}
					transition={{
						duration: isActive ? 0.8 : FADE_OUT_DURATION,
						delay: isActive ? MAC_DELAY : 0,
						ease: 'easeOut',
					}}
				/>
			</div>
		</div>
	);
};
