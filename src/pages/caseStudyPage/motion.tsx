import { motion } from 'framer-motion';
import { ReactNode } from 'react';

// Same entrance language as the About and FounderAccords heroes: each piece
// rises 20px out of a 12px blur, on the site's ease-out curve.
export const EASE = [0.22, 1, 0.36, 1] as const;
export const blurInit = { opacity: 0, y: 20, filter: 'blur(12px)' };
export const blurAnim = { opacity: 1, y: 0, filter: 'blur(0px)' };

// First-load sequence (seconds).
export const T = {
	breadcrumb: 0.075,
	eyebrow: 0.25,
	title: 0.5,
	wordStep: 0.15,
	summaryAfterTitle: 0.35,
	factsAfterSummary: 0.2,
	heroAfterFacts: 0.2,
	word: 0.5,
	small: 0.4,
	hero: 0.8,
};

export const enter = (delay: number, duration = T.small) => ({
	initial: blurInit,
	animate: blurAnim,
	transition: { delay, duration, ease: EASE },
});

// Below the fold: reveal once, as the block scrolls into view.
export function Reveal({
	children,
	className,
	as = 'div',
	delay = 0,
}: {
	children: ReactNode;
	className?: string;
	as?: 'div' | 'section' | 'figure';
	delay?: number;
}) {
	const Tag = motion[as];
	return (
		<Tag
			className={className}
			data-reveal=""
			initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
			whileInView={blurAnim}
			viewport={{ once: true, amount: 0.15 }}
			transition={{ delay, duration: 0.6, ease: EASE }}
		>
			{children}
		</Tag>
	);
}

// Title split into words that blur in one after another, like the heroes.
export function AnimatedWords({ text, start }: { text: string; start: number }) {
	const words = text.split(' ');
	return (
		<>
			{words.map((w, i) => (
				<span key={`${w}-${i}`}>
					<motion.span data-anim="" style={{ display: 'inline-block' }} {...enter(start + i * T.wordStep, T.word)}>
						{w}
					</motion.span>
					{i < words.length - 1 ? ' ' : null}
				</span>
			))}
		</>
	);
}

export const titleEnd = (text: string) => T.title + (text.split(' ').length - 1) * T.wordStep + T.word * 0.5;
