import { motion, Variants } from 'framer-motion';
import { Button } from '@/components';
import { useOpenContact } from '@/hooks/useOpenContact';
import classes from './caseStudyPage.module.scss';
import { blurAnim, blurInit, EASE } from './motion';

// Plays once, when the section scrolls into view: the heading word by word
// (the italic word after a beat, like the heroes), then the line, then the
// button.
const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.15 } } };
const item: Variants = {
	hidden: blurInit,
	show: { ...blurAnim, transition: { duration: 0.5, ease: EASE } },
};
const beat: Variants = {
	hidden: blurInit,
	show: { ...blurAnim, transition: { delay: 0.2, duration: 0.5, ease: EASE } },
};

const WORDS = ['Ready', 'to', 'build'];

// Closing call to action shared by /work and every case study.
export function WorkCta() {
	const openContact = useOpenContact();
	return (
		<motion.section
			className={classes.cta}
			aria-labelledby="work-cta-heading"
			variants={container}
			initial="hidden"
			whileInView="show"
			viewport={{ once: true, amount: 0.5 }}
		>
			<h2 id="work-cta-heading" className={classes.ctaHeading}>
				{WORDS.map((w) => (
					<span key={w}>
						<motion.span data-anim="" className={classes.ctaWord} variants={item}>
							{w}
						</motion.span>{' '}
					</span>
				))}
				<motion.span data-anim="" className={`${classes.ctaWord} ${classes.italic}`} variants={beat}>
					yours?
				</motion.span>
			</h2>
			<motion.p className={classes.ctaText} data-cta-text="" variants={beat}>
				Websites, apps and AI products for founders who want to move fast and build it right.
			</motion.p>
			<motion.div data-cta-button="" variants={beat}>
				<Button variant="primary" size="md" onClick={openContact}>
					Build Now
				</Button>
			</motion.div>
		</motion.section>
	);
}
