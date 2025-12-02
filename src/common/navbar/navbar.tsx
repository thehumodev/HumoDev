import { Button, Typography } from '@/components';
import classes from './navbar.module.scss';

export function Navbar() {
	return (
			<div className={classes.container}>
				<img
					src="../../../public/assets/icons/HumoLogo.svg"
					alt="Humo Logo"
					// className={`${styles.logo} ${logoClassName}`}
					style={{
						width: 80,
						height: 67,
						marginTop: 0,
					}}
				/>
				<div className={classes.linkContainer}>
					<Typography size="md" type="mono" variant="medium" onClick={() => console.log('Clicked ABOUT')}>
						ABOUT
					</Typography>
					<Typography size="md" type="mono" variant="medium">
						PROJECTS
					</Typography>
					<Typography size="md" type="mono" variant="medium">
						SERVICES
					</Typography>
					<Typography size="md" type="mono" variant="medium">
						PEOPLE
					</Typography>
					<Typography size="md" type="mono" variant="medium">
						PROCESS
					</Typography>
				</div>
				<Button as="link" size="md" className={classes.button} variant="ghost" href="gay">
					Let's Talk
				</Button>
			</div>
	);
}
