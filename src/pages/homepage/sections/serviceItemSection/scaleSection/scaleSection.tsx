import { useNavigate } from 'react-router-dom';
import { ServiceItemSection } from '../serviceItemSection';

type Props = { isActive?: boolean; isGradientExpanded?: boolean; hasBeenSeen?: boolean };

export const SCALE_GRADIENT = 'radial-gradient(93.36% 131.01% at 50% 93.42%, #004C21 1%, #CCFFE2 100%)';

export const ScaleSection = ({ isActive = false, isGradientExpanded = false, hasBeenSeen = false }: Props) => {
	const navigate = useNavigate();
	return (
		<ServiceItemSection
			label="Services"
			title="Scale"
			subtext="Build platforms that handle demand, brands that resonate, and systems built for growth."
			buttonLabel="Explore"
			gradient={SCALE_GRADIENT}
			isActive={isActive}
			isGradientExpanded={isGradientExpanded}
			hasBeenSeen={hasBeenSeen}
			onButtonClick={() => navigate('/services/scale')}
		/>
	);
};
