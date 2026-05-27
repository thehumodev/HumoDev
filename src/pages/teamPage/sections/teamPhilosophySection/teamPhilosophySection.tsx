import { TeamHeroSection } from '@/pages/homepage/sections';
import classes from './teamPhilosophySection.module.scss';

type Props = { isActive?: boolean; hasBeenSeen?: boolean };

// Reuses the homepage's TeamHeroSection ("We care about what we build…
// Most importantly the why.") so the word-by-word stagger and italic accent
// stay identical across pages.
export function TeamPhilosophySection({ isActive = false, hasBeenSeen = false }: Props) {
	return (
		<section className={classes.section}>
			<TeamHeroSection isActive={isActive} hasBeenSeen={hasBeenSeen} />
		</section>
	);
}
