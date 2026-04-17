import { ServiceItemSection } from '../serviceItemSection';

type Props = { isActive?: boolean; isGradientExpanded?: boolean };

export const SCALE_GRADIENT = 'radial-gradient(93.36% 131.01% at 50% 93.42%, #004C21 1%, #CCFFE2 100%)';

export const ScaleSection = ({ isActive = false, isGradientExpanded = false }: Props) => (
	<ServiceItemSection
		label="Services"
		title="Scale"
		subtext="Build platforms that handle demand, brands that resonate, and systems built for growth."
		buttonLabel="Explore"
		gradient={SCALE_GRADIENT}
		isActive={isActive}
		isGradientExpanded={isGradientExpanded}
	/>
);
