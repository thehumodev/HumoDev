import { Button } from '@/components';
import { useOpenContact } from '@/hooks/useOpenContact';
import classes from './caseStudyPage.module.scss';

// Closing call to action shared by /work and every case study.
export function WorkCta() {
	const openContact = useOpenContact();
	return (
		<section className={classes.cta} aria-labelledby="work-cta-heading">
			<h2 id="work-cta-heading" className={classes.ctaHeading}>
				Ready to build <span className={classes.italic}>yours?</span>
			</h2>
			<p className={classes.ctaText}>
				Websites, apps and AI products for founders who want to move fast and build it right.
			</p>
			<Button variant="primary" size="md" onClick={openContact}>
				Tell us what you're building
			</Button>
		</section>
	);
}
