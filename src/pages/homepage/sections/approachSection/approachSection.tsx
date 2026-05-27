import { motion } from 'framer-motion';
import classes from './approachSection.module.scss';

type Props = { isActive?: boolean; hasBeenSeen?: boolean };

type Word = { text: string; italic?: boolean };

const LINES: Word[][] = [
	[
		{ text: 'Wherever' },
		{ text: 'you' },
		{ text: 'are' },
		{ text: 'in' },
		{ text: 'the' },
		{ text: 'journey,' },
		{ text: 'we' },
		{ text: 'move' },
		{ text: 'forward' },
		{ text: 'together.', italic: true },
	],
];

const WORDS: Word[] = LINES.flat();

const LABEL_DELAY = 0.15;
const FIRST_WORD_DELAY = 0.5;
const WORD_STAGGER = 0.11;
const WORD_DURATION = 0.45;
const FADE_OUT_DURATION = 0.125;
// Extra breath after the comma in "...journey,"
const COMMA_PAUSE = 0.225;
const COMMA_AFTER_INDEX = 5;
// Extra breath before "together." — word index 9 comes after "forward" (8).
const FORWARD_PAUSE = 0.4;
const FORWARD_AFTER_INDEX = 8;

export const ApproachSection = ({ isActive = false, hasBeenSeen = false }: Props) => {
	let wordIndex = 0;
	return (
		<div className={classes.mainContainer}>
			<motion.span
				className={classes.label}
				initial={{ opacity: 0 }}
				animate={{ opacity: isActive ? 1 : 0 }}
				transition={hasBeenSeen ? { duration: 0 } : {
					duration: isActive ? 0.2 : FADE_OUT_DURATION,
					delay: isActive ? LABEL_DELAY : 0,
					ease: 'easeOut',
				}}
			>
				Approach
			</motion.span>
			<h2 className={classes.heading}>
				{LINES.map((line, lineIdx) => (
					<span key={lineIdx} className={classes.line}>
						{line.map((word, i) => {
							const currentIndex = wordIndex++;
							return (
								<motion.span
									key={`${lineIdx}-${i}`}
									className={word.italic ? classes.italic : undefined}
									initial={{ opacity: 0, filter: 'blur(8px)' }}
									animate={{
										opacity: isActive ? 1 : 0,
										filter: isActive ? 'blur(0px)' : 'blur(8px)',
									}}
									transition={hasBeenSeen ? { duration: 0 } : {
										duration: isActive ? WORD_DURATION : FADE_OUT_DURATION,
										delay: isActive
											? FIRST_WORD_DELAY +
											  currentIndex * WORD_STAGGER +
											  (currentIndex > COMMA_AFTER_INDEX ? COMMA_PAUSE : 0) +
											  (currentIndex > FORWARD_AFTER_INDEX ? FORWARD_PAUSE : 0)
											: 0,
										ease: 'easeOut',
									}}
								>
									{word.text}
									{i < line.length - 1 ? ' ' : ''}
								</motion.span>
							);
						})}
					</span>
				))}
			</h2>
			{/* Total animated duration consumed by the word sequence (for parent timing if needed). */}
			<span className={classes.srOnly} aria-hidden>
				{WORDS.map((w) => w.text).join(' ')}
			</span>
		</div>
	);
};
