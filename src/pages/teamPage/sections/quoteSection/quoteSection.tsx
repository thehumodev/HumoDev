import { motion } from 'framer-motion';
import { Fragment } from 'react';
import classes from './quoteSection.module.scss';

type Props = { isActive?: boolean; hasBeenSeen?: boolean };

// Word-by-word reveal: "The gap between affordable and great" then a longer
// breath before "was too wide to ignore." Smart quotes stay attached to the
// first and last words so punctuation reads naturally.
type Word = { text: string; extraGapBefore?: number };

const QUOTE_WORDS: Word[] = [
	{ text: '“The' },
	{ text: 'gap' },
	{ text: 'between' },
	{ text: 'affordable' },
	{ text: 'and' },
	{ text: 'great' },
	{ text: 'was', extraGapBefore: 0.25 },
	{ text: 'too' },
	{ text: 'wide' },
	{ text: 'to' },
	{ text: 'ignore.”' },
];

const FIRST_WORD_DELAY = 0.2;
const WORD_STAGGER = 0.09;
const WORD_DURATION = 0.45;
const FADE_OUT_DURATION = 0.125;
const EASE = [0.22, 1, 0.36, 1] as const;

// Cumulative delay for each word — previous delay + stagger + any phrase gap.
const WORD_DELAYS: number[] = QUOTE_WORDS.reduce<number[]>((acc, word, i) => {
	if (i === 0) acc.push(FIRST_WORD_DELAY);
	else acc.push(acc[i - 1] + WORD_STAGGER + (word.extraGapBefore ?? 0));
	return acc;
}, []);

const blurInit = { opacity: 0, y: 20, filter: 'blur(12px)' };
const blurAnim = { opacity: 1, y: 0, filter: 'blur(0px)' };

export function QuoteSection({ isActive = false, hasBeenSeen = false }: Props) {
	return (
		<section className={classes.quote}>
			<p className={classes.text}>
				{QUOTE_WORDS.map((word, i) => (
					// Space lives OUTSIDE the inline-block motion.span so adjacent words
					// get visible separation (whitespace inside an inline-block collapses).
					<Fragment key={i}>
						<motion.span
							className={classes.word}
							initial={blurInit}
							animate={isActive ? blurAnim : blurInit}
							transition={hasBeenSeen ? { duration: 0 } : {
								delay: isActive ? WORD_DELAYS[i] : 0,
								duration: isActive ? WORD_DURATION : FADE_OUT_DURATION,
								ease: EASE,
							}}
						>
							{word.text}
						</motion.span>
						{i < QUOTE_WORDS.length - 1 ? ' ' : ''}
					</Fragment>
				))}
			</p>
		</section>
	);
}
