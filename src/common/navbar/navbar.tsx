import { useNavigate } from 'react-router-dom';
import { Button, Typography } from '@/components';
import classes from './navbar.module.scss';

interface NavbarProps {
	frosted?: boolean;
	onService?: boolean;
	/** rgba string computed from the active section's gradient (derived, not hardcoded). */
	buttonTint?: string;
	/** Skip the 3.5s drop-in animation. Use when arriving at a page directly (not via the intro). */
	instant?: boolean;
}

const ExternalArrow = () => (
	<svg
		width="10"
		height="10"
		viewBox="0 0 10 10"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		style={{ marginLeft: 2, verticalAlign: 'middle', transform: 'translateY(-2px)' }}
	>
		<path
			d="M2 8L8 2M8 2H3.5M8 2V6.5"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

export function Navbar({ frosted = false, onService = false, buttonTint, instant = false }: NavbarProps) {
	const navigate = useNavigate();
	return (
		<div
			className={`${classes.wrapper} ${frosted ? classes.frosted : ''} ${onService ? classes.onService : ''} ${instant ? classes.instant : ''}`}
			style={buttonTint ? ({ '--button-tint': buttonTint } as React.CSSProperties) : undefined}
		>
			<div className={classes.container}>
				<img
					src="../../../public/assets/icons/HumoLogo.svg"
					alt="Humo Logo"
					className={classes.logo}
					onClick={() => navigate('/')}
					style={{
						width: 80,
						height: 20,
						marginTop: 0,
						cursor: 'pointer',
					}}
				/>
				<div className={classes.linkContainer}>
					<Typography size="md" type="mono" variant="medium" onClick={() => navigate('/about')}>
						ABOUT
					</Typography>
					<Typography size="md" type="mono" variant="medium">
						PROJECTS<ExternalArrow />
					</Typography>
					<Typography size="md" type="mono" variant="medium" onClick={() => navigate('/services')}>
						SERVICES
					</Typography>
					<Typography size="md" type="mono" variant="medium">
						PROCESS<ExternalArrow />
					</Typography>
					<Typography size="md" type="mono" variant="medium" onClick={() => navigate('/team')}>
						TEAM
					</Typography>
				</div>
				<Button size="md" className={classes.button} variant="pop-up">
					Let's Talk
				</Button>
			</div>
		</div>
	);
}
