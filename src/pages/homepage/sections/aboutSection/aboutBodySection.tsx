import { motion } from 'framer-motion';
import { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components';
import classes from './aboutBodySection.module.scss';

type Props = { isActive?: boolean; hasBeenSeen?: boolean };

// Word-by-word reveal in four phrases:
//   1. "HUMO™"
//   2. "is a brand and technology agency that brings together design excellence,"
//   3. "technical precision,"
//   4. "and strategic clarity."
// `extraGapBefore` adds the phrase-break breath BEFORE the first word of each
// new phrase. The comma stays attached to the prior word so punctuation reads
// naturally with phrase 2 ending in "excellence," etc.
type Word = { text: string; className?: string; extraGapBefore?: number };

const WORDS: Word[] = [
	{ text: 'HUMO™', className: 'humo' },
	{ text: 'is', extraGapBefore: 0.25 },
	{ text: 'a' },
	{ text: 'brand' },
	{ text: 'and' },
	{ text: 'technology' },
	{ text: 'agency' },
	{ text: 'that' },
	{ text: 'brings' },
	{ text: 'together' },
	{ text: 'design' },
	{ text: 'excellence,' },
	{ text: 'technical', extraGapBefore: 0.25 },
	{ text: 'precision,' },
	{ text: 'and', extraGapBefore: 0.25 },
	{ text: 'strategic' },
	{ text: 'clarity.' },
];

const FIRST_WORD_DELAY = 0.2;
const WORD_STAGGER = 0.09;
const WORD_DURATION = 0.45;
const FADE_OUT_DURATION = 0.125;
const EASE = [0.22, 1, 0.36, 1] as const;

// Cumulative delay per word — previous delay + stagger + any phrase gap.
const WORD_DELAYS: number[] = WORDS.reduce<number[]>((acc, word, i) => {
	if (i === 0) acc.push(FIRST_WORD_DELAY);
	else acc.push(acc[i - 1] + WORD_STAGGER + (word.extraGapBefore ?? 0));
	return acc;
}, []);

// Button lands shortly after the last word's animation completes.
const LAST_WORD_END = WORD_DELAYS[WORD_DELAYS.length - 1] + WORD_DURATION;
const BUTTON_DELAY = LAST_WORD_END + 0.15;

export const AboutBodySection = ({ isActive = false, hasBeenSeen = false }: Props) => {
	const navigate = useNavigate();

	return (
		<div className={classes.mainContainer}>
			<p className={classes.body}>
				{WORDS.map((word, i) => (
					// Space lives OUTSIDE the inline-block motion.span so adjacent words
					// get visible separation (whitespace inside an inline-block collapses).
					<Fragment key={i}>
						<motion.span
							className={word.className === 'humo' ? `${classes.word} ${classes.humo}` : classes.word}
							initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
							animate={{
								opacity: isActive ? 1 : 0,
								y: isActive ? 0 : 20,
								filter: isActive ? 'blur(0px)' : 'blur(8px)',
							}}
							transition={hasBeenSeen ? { duration: 0 } : {
								duration: isActive ? WORD_DURATION : FADE_OUT_DURATION,
								delay: isActive ? WORD_DELAYS[i] : 0,
								ease: EASE,
							}}
						>
							{word.text}
						</motion.span>
						{i < WORDS.length - 1 ? ' ' : ''}
					</Fragment>
				))}
			</p>
			<motion.div
				initial={{ y: 40, opacity: 0 }}
				animate={{
					y: isActive ? 0 : 40,
					opacity: isActive ? 1 : 0,
				}}
				transition={hasBeenSeen ? { duration: 0 } : {
					duration: isActive ? 0.4 : FADE_OUT_DURATION,
					delay: isActive ? BUTTON_DELAY : 0,
					ease: 'easeOut',
				}}
			>
				<Button
					size="md"
					variant="pop-up"
					className={classes.button}
					onClick={() => navigate('/about')}
				>
					Know More
				</Button>
			</motion.div>
		</div>
	);
};
