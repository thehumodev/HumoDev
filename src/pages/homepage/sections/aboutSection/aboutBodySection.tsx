import { motion } from 'framer-motion';
import { Button } from '@/components';
import classes from './aboutBodySection.module.scss';

type Props = { isActive?: boolean };

const PHRASE_DURATION = 1;

const PHRASES: { text: string; className?: string; gap: number }[] = [
	{ text: 'HUMO™', className: 'humo', gap: 0 },
	{ text: ' is a brand and technology agency that', gap: 1 },
	{ text: ' brings together design excellence', gap: 1.6 },
	{ text: ', technical precision', gap: 1 },
	{ text: ', and strategic clarity.', gap: 1 },
];

const PHRASE_DELAYS = PHRASES.reduce<number[]>((acc, phrase, i) => {
	acc.push(i === 0 ? phrase.gap : acc[i - 1] + phrase.gap);
	return acc;
}, []);

export const AboutBodySection = ({ isActive = false }: Props) => {
	const buttonDelay = PHRASE_DELAYS[PHRASE_DELAYS.length - 1] + PHRASE_DURATION + 0.3;

	return (
		<div className={classes.mainContainer}>
			<p className={classes.body}>
				{PHRASES.map((phrase, i) => (
					<motion.span
						key={i}
						className={phrase.className === 'humo' ? classes.humo : undefined}
						initial={{ opacity: 0, filter: 'blur(8px)' }}
						animate={{
							opacity: isActive ? 1 : 0,
							filter: isActive ? 'blur(0px)' : 'blur(8px)',
						}}
						transition={{
							duration: PHRASE_DURATION,
							delay: isActive ? PHRASE_DELAYS[i] : 0,
							ease: 'easeOut',
						}}
					>
						{phrase.text}
					</motion.span>
				))}
			</p>
			<motion.div
				initial={{ y: 40, opacity: 0 }}
				animate={{
					y: isActive ? 0 : 40,
					opacity: isActive ? 1 : 0,
				}}
				transition={{
					duration: 0.8,
					delay: isActive ? buttonDelay : 0,
					ease: 'easeOut',
				}}
			>
				<Button size="md" variant="pop-up">
					Know More
				</Button>
			</motion.div>
		</div>
	);
};
