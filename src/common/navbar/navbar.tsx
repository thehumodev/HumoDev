import { Button, Typography } from '@/components';
import { motion } from 'framer-motion';
import classes from './navbar.module.scss';

interface NavbarProps {
	frosted?: boolean;
}

export function Navbar({ frosted = false }: NavbarProps) {
	return (
		<motion.div
			className={`${classes.wrapper} ${frosted ? classes.frosted : ''}`}
			style={{ transition: 'background 0.4s ease, backdrop-filter 0.4s ease' }}
			initial={{ y: -20, opacity: 0 }}
			animate={{ y: 0, opacity: 1 }}
			transition={{ duration: 0.5, ease: 'linear', delay: 3.5 }}
		>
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
				<Button size="md" className={classes.button} variant="pop-up">
					Let's Talk
				</Button>
			</div>
		</motion.div>
	);
}
