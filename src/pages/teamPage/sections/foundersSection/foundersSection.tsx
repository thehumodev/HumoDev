import { Founder, FounderCard } from './founderCard';
import classes from './foundersSection.module.scss';

type Props = { isActive?: boolean; hasBeenSeen?: boolean };

const UQ: Founder = {
	role: 'CO-FOUNDER & CEO',
	name: 'Umar Quasim',
	description:
		"Leads with a designer's instinct and a founder's conviction. Making sure every decision at HUMO is made with both craft and clarity.",
	image: '/assets/images/UQ.webp',
	imageMobile: '/assets/images/UQ_M.png',
	linkedin: 'https://www.linkedin.com/in/theumarquasim/',
};

const OK: Founder = {
	role: 'CO-FOUNDER & COO',
	name: 'Omar Khan',
	description:
		'Turns plans into delivery. He owns the systems and the trust that comes from shipping what was promised, every time.',
	image: '/assets/images/OK.webp',
	imageMobile: '/assets/images/OK_M.png',
	linkedin: 'https://www.linkedin.com/in/theomarkhan/',
};

const MKP: Founder = {
	role: 'CO-FOUNDER & CTO',
	name: 'Mayank Kumar',
	description:
		'Builds the foundation everything else stands on. Technology that serves the experience, never competes with it.',
	image: '/assets/images/MKP.webp',
	imageMobile: '/assets/images/MKP_M.png',
	linkedin: 'https://www.linkedin.com/in/themayankumar/',
};

// UQ takes a viewport on his own — full-width landscape card with the photo
// positioned upper-third so his face lands in frame even at a wide aspect.
export function FounderHeroSection({ isActive = false, hasBeenSeen = false }: Props) {
	return (
		<section className={classes.section}>
			<FounderCard founder={UQ} variant="hero" isActive={isActive} hasBeenSeen={hasBeenSeen} />
		</section>
	);
}

// OK + MKP share the next viewport, side-by-side at half width each. Right
// card stagger lets the eye read left → right rather than landing together.
// Used at >1024px only; below that the page swaps in two separate full-width
// sections (FounderOKSection / FounderMKPSection) so each founder gets their
// own viewport like UQ does.
export function FounderPairSection({ isActive = false, hasBeenSeen = false }: Props) {
	return (
		<section className={classes.section}>
			<div className={classes.pairRow}>
				<FounderCard founder={OK} variant="half" isActive={isActive} hasBeenSeen={hasBeenSeen} delayOffset={0} />
				<FounderCard founder={MKP} variant="half" isActive={isActive} hasBeenSeen={hasBeenSeen} delayOffset={0.075} />
			</div>
		</section>
	);
}

// OK alone, full-width — replaces half of the pair when the page is in its
// ≤1024 layout. Uses the hero variant so the framing matches UQ's section
// (same 185px Figma padding and full-bleed photo).
export function FounderOKSection({ isActive = false, hasBeenSeen = false }: Props) {
	return (
		<section className={classes.section}>
			<FounderCard founder={OK} variant="hero" isActive={isActive} hasBeenSeen={hasBeenSeen} />
		</section>
	);
}

// MKP alone, full-width — pairs with FounderOKSection above.
export function FounderMKPSection({ isActive = false, hasBeenSeen = false }: Props) {
	return (
		<section className={classes.section}>
			<FounderCard founder={MKP} variant="hero" isActive={isActive} hasBeenSeen={hasBeenSeen} />
		</section>
	);
}
