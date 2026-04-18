import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components';
import classes from './aboutBodySection.module.scss';

type Props = { isActive?: boolean };

const PHRASE_DURATION = 1;

type Phrase = { text: string; className?: string; gap: number };

const LINES: Phrase[][] = [
	[
		{ text: 'HUMO™', className: 'humo', gap: 0 },
		{ text: ' is a brand and technology agency that', gap: 1 },
	],
	[{ text: 'brings together design excellence, technical', gap: 1.8 }],
	[{ text: 'precision, and strategic clarity.', gap: 1.8 }],
];

const PHRASES: Phrase[] = LINES.flat();

const PHRASE_DELAYS = PHRASES.reduce<number[]>((acc, phrase, i) => {
	acc.push(i === 0 ? phrase.gap : acc[i - 1] + phrase.gap);
	return acc;
}, []);

export const AboutBodySection = ({ isActive = false }: Props) => {
	const navigate = useNavigate();
	const buttonDelay = PHRASE_DELAYS[PHRASE_DELAYS.length - 1] + PHRASE_DURATION + 0.3;

	let phraseIndex = 0;

	return (
		<div className={classes.mainContainer}>
			<p className={classes.body}>
				{LINES.map((line, lineIdx) => (
					<span key={lineIdx} className={classes.line}>
						{line.map((phrase) => {
							const i = phraseIndex++;
							return (
								<motion.span
									key={i}
									className={phrase.className === 'humo' ? classes.humo : undefined}
									initial={{ opacity: 0, filter: 'blur(8px)' }}
									animate={{
										opacity: isActive ? 1 : 0,
										filter: isActive ? 'blur(0px)' : 'blur(8px)',
									}}
									transition={{
										duration: isActive ? PHRASE_DURATION : 0,
										delay: isActive ? PHRASE_DELAYS[i] : 0,
										ease: 'easeOut',
									}}
								>
									{phrase.text}
								</motion.span>
							);
						})}
					</span>
				))}
			</p>
			<motion.div
				initial={{ y: 40, opacity: 0 }}
				animate={{
					y: isActive ? 0 : 40,
					opacity: isActive ? 1 : 0,
				}}
				transition={{
					duration: isActive ? 0.8 : 0,
					delay: isActive ? buttonDelay : 0,
					ease: 'easeOut',
				}}
			>
				<Button size="md" variant="pop-up" onClick={() => navigate('/about')}>
					Know More
				</Button>
			</motion.div>
		</div>
	);
};
