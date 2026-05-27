import { useNavigate } from 'react-router-dom';
import { ServiceItemSection } from '../serviceItemSection';

type Props = { isActive?: boolean; isGradientExpanded?: boolean; hasBeenSeen?: boolean };

export const EVOLVE_GRADIENT = 'radial-gradient(114% 159.98% at 50% 93.42%, #4C1200 1%, #FFD8CC 100%)';

export const EvolveSection = ({ isActive = false, isGradientExpanded = false, hasBeenSeen = false }: Props) => {
	const navigate = useNavigate();
	return (
		<ServiceItemSection
			label="Services"
			title="Evolve"
			subtext="Advanced capabilities, proactive support, and infrastructure that adapts as you grow."
			buttonLabel="Explore"
			gradient={EVOLVE_GRADIENT}
			isActive={isActive}
			isGradientExpanded={isGradientExpanded}
			hasBeenSeen={hasBeenSeen}
			onButtonClick={() => navigate('/services/evolve')}
		/>
	);
};
