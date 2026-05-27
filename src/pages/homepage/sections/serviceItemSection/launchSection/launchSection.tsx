import { useNavigate } from 'react-router-dom';
import { ServiceItemSection } from '../serviceItemSection';

type Props = { isActive?: boolean; isGradientExpanded?: boolean; hasBeenSeen?: boolean };

export const LAUNCH_GRADIENT = 'radial-gradient(77.88% 109.3% at 50% 100%, #160FFD 1%, #D0CFFE 100%)';

export const LaunchSection = ({ isActive = false, isGradientExpanded = false, hasBeenSeen = false }: Props) => {
	const navigate = useNavigate();
	return (
		<ServiceItemSection
			label="Services"
			title="Launch"
			subtext="Validate fast, ship with confidence, and build a foundation that scales with you."
			buttonLabel="Explore"
			gradient={LAUNCH_GRADIENT}
			isActive={isActive}
			isGradientExpanded={isGradientExpanded}
			hasBeenSeen={hasBeenSeen}
			onButtonClick={() => navigate('/services/launch')}
		/>
	);
};
