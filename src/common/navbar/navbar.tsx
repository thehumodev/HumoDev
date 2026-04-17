import { Button, Typography } from '@/components';
import classes from './navbar.module.scss';

interface NavbarProps {
	frosted?: boolean;
	onService?: boolean;
	/** rgba string computed from the active section's gradient (derived, not hardcoded). */
	buttonTint?: string;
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

export function Navbar({ frosted = false, onService = false, buttonTint }: NavbarProps) {
	return (
		<div
			className={`${classes.wrapper} ${frosted ? classes.frosted : ''} ${onService ? classes.onService : ''}`}
			style={buttonTint ? ({ '--button-tint': buttonTint } as React.CSSProperties) : undefined}
		>
			<div className={classes.frostedLayer} />
			<div className={classes.container}>
				<img
					src="../../../public/assets/icons/HumoLogo.svg"
					alt="Humo Logo"
					className={classes.logo}
					style={{
						width: 80,
						height: 20,
						marginTop: 0,
					}}
				/>
				<div className={classes.linkContainer}>
					<Typography size="md" type="mono" variant="medium" onClick={() => console.log('Clicked ABOUT')}>
						ABOUT
					</Typography>
					<Typography size="md" type="mono" variant="medium">
						PROJECTS<ExternalArrow />
					</Typography>
					<Typography size="md" type="mono" variant="medium">
						SERVICES
					</Typography>
					<Typography size="md" type="mono" variant="medium">
						PROCESS<ExternalArrow />
					</Typography>
					<Typography size="md" type="mono" variant="medium">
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
