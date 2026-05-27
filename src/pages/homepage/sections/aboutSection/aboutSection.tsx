import { motion } from 'framer-motion';
import { Typography } from '@/components';
import classes from './aboutSection.module.scss';

type Props = { isActive?: boolean; hasBeenSeen?: boolean };

export const AboutSection = ({ isActive = false, hasBeenSeen = false }: Props) => {
	return (
		<div className={classes.mainContainer}>
			<span className={classes.labelContainer}>
				<motion.span
					className={classes.labelText}
					initial={{ opacity: 0 }}
					animate={{ opacity: isActive ? 1 : 0 }}
					transition={hasBeenSeen ? { duration: 0 } : { duration: isActive ? 0.2 : 0, ease: 'linear' }}
				>
					ABOUT
				</motion.span>
				<motion.span
					initial={{ opacity: 0, filter: 'blur(8px)' }}
					animate={{
						opacity: isActive ? 1 : 0,
						filter: isActive ? 'blur(0px)' : 'blur(8px)',
					}}
					transition={hasBeenSeen ? { duration: 0 } : {
						duration: isActive ? 0.25 : 0,
						delay: isActive ? 0.2 : 0,
						ease: 'easeOut',
					}}
				>
					<Typography size="md" variant="bold" type="mono">
						HUMO
					</Typography>
				</motion.span>
			</span>
			<motion.h2
				className={classes.heading}
				initial={{ y: 40, filter: 'blur(12px)', opacity: 0 }}
				animate={{
					y: isActive ? 0 : 40,
					filter: isActive ? 'blur(0px)' : 'blur(12px)',
					opacity: isActive ? 1 : 0,
				}}
				transition={hasBeenSeen ? { duration: 0 } : {
					duration: isActive ? 0.7 : 0,
					delay: isActive ? 0.45 : 0,
					ease: 'easeOut',
				}}
			>
				Harmony in Unified Modern Operations
			</motion.h2>
		</div>
	);
};
