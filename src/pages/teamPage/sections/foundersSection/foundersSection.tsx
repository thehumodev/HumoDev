import { Founder, FounderCard } from './founderCard';
import classes from './foundersSection.module.scss';

type Props = { isActive?: boolean };

const UQ: Founder = {
	role: 'CO-FOUNDER & CEO',
	name: 'Umar Quasim',
	description:
		"Leads with a designer's instinct and a founder's conviction. Making sure every decision at HUMO is made with both craft and clarity.",
	image: '/assets/images/UQ.webp',
	linkedin: 'https://www.linkedin.com/in/theumarquasim/',
};

const OK: Founder = {
	role: 'CO-FOUNDER & COO',
	name: 'Omar Khan',
	description:
		'Turns plans into delivery. He owns the systems and the trust that comes from shipping what was promised, every time.',
	image: '/assets/images/OK.webp',
	linkedin: 'https://www.linkedin.com/in/theomarkhan/',
};

const MKP: Founder = {
	role: 'CO-FOUNDER & CTO',
	name: 'Mayank Kumar',
	description:
		'Builds the foundation everything else stands on. Technology that serves the experience, never competes with it.',
	image: '/assets/images/MKP.webp',
	linkedin: 'https://www.linkedin.com/in/themayankumar/',
};

// UQ takes a viewport on his own — full-width landscape card with the photo
// positioned upper-third so his face lands in frame even at a wide aspect.
export function FounderHeroSection({ isActive = false }: Props) {
	return (
		<section className={classes.section}>
			<FounderCard founder={UQ} variant="hero" isActive={isActive} />
		</section>
	);
}

// OK + MKP share the next viewport, side-by-side at half width each. Right
// card stagger lets the eye read left → right rather than landing together.
export function FounderPairSection({ isActive = false }: Props) {
	return (
		<section className={classes.section}>
			<div className={classes.pairRow}>
				<FounderCard founder={OK} variant="half" isActive={isActive} delayOffset={0} />
				<FounderCard founder={MKP} variant="half" isActive={isActive} delayOffset={0.15} />
			</div>
		</section>
	);
}
