import { motion } from 'framer-motion';
import classes from './teamHeroSection.module.scss';

type Props = { isActive?: boolean; hasBeenSeen?: boolean };

type Word = { text: string; italic?: boolean; extraGapBefore?: number };

const INITIAL_DELAY = 0.3;
const WORD_STAGGER = 0.075;
const GROUP_GAP = 0.2;
const WORD_DURATION = 0.3;
const FADE_OUT_DURATION = 0.125;

// Each word knows if it starts a new "group" (extra pause before it).
const LINES: Word[][] = [
	[
		{ text: 'We' },
		{ text: 'care' },
		{ text: 'about', extraGapBefore: GROUP_GAP },
		{ text: 'what' },
		{ text: 'we' },
		{ text: 'build.' },
		{ text: 'Most', extraGapBefore: GROUP_GAP },
		{ text: 'importantly' },
		{ text: 'the', extraGapBefore: GROUP_GAP },
		{ text: 'why.', italic: true },
	],
];

// Precompute cumulative delays across the flattened word order.
const WORD_DELAYS: number[][] = (() => {
	const result: number[][] = [];
	let running = INITIAL_DELAY;
	let first = true;
	for (const line of LINES) {
		const lineDelays: number[] = [];
		for (const word of line) {
			if (first) {
				first = false;
			} else {
				running += WORD_STAGGER + (word.extraGapBefore ?? 0);
			}
			lineDelays.push(running);
		}
		result.push(lineDelays);
	}
	return result;
})();

export const TeamHeroSection = ({ isActive = false, hasBeenSeen = false }: Props) => (
	<div className={classes.mainContainer}>
		<h2 className={classes.heading}>
			{LINES.map((line, lineIdx) => (
				<span key={lineIdx} className={classes.line}>
					{line.map((word, i) => (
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
								delay: isActive ? WORD_DELAYS[lineIdx][i] : 0,
								ease: 'easeOut',
							}}
						>
							{word.text}
							{i < line.length - 1 ? ' ' : ''}
						</motion.span>
					))}
				</span>
			))}
		</h2>
	</div>
);
