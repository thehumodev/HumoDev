import { motion } from 'framer-motion';
import { MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/common';
import { Footer } from '@/components';
import { caseStudies } from '@/content/work';
import { displayName } from '../caseStudyPage/caseStudyPage';
import { enter, T } from '../caseStudyPage/motion';
import { useSmoothScroll } from '../caseStudyPage/useSmoothScroll';
import { WorkCta } from '../caseStudyPage/workCta';
import base from '../caseStudyPage/caseStudyPage.module.scss';
import classes from './workPage.module.scss';

// Eyebrow, then the title word by word (the italic word last, after a beat,
// as on the About hero), the intro, then the cards one after another.
const SELECTED_AT = 0.3;
const WORK_AT = 0.7;
const INTRO_AT = 1.05;
const CARDS_AT = 1.3;
const CARD_STEP = 0.15;

export function WorkPage() {
	const navigate = useNavigate();
	useSmoothScroll();

	const go = (to: string) => (e: MouseEvent<HTMLAnchorElement>) => {
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		e.preventDefault();
		navigate(to);
	};

	return (
		<div className={base.page}>
			<Navbar frosted instant />
			<main className={base.main}>
				{/* The first screen holds the intro and the cards, so the closing
				    call to action always starts below the fold. */}
				<div className={classes.firstScreen}>
					<header className={base.header}>
						<motion.p className={base.eyebrow} {...enter(T.breadcrumb)}>
							<span>Work</span>
							<span aria-hidden="true">·</span>
							<span className={base.eyebrowBold}>HUMO</span>
						</motion.p>
						<h1 className={base.title}>
							<motion.span data-anim="" style={{ display: 'inline-block' }} {...enter(SELECTED_AT, T.word)}>
								Selected
							</motion.span>{' '}
							<motion.span data-anim="" className={base.italic} style={{ display: 'inline-block' }} {...enter(WORK_AT, T.word)}>
								work
							</motion.span>
						</h1>
						<motion.p className={base.summary} {...enter(INTRO_AT)}>
							Brands, websites and apps we have designed and built with founders, from a coaching institute in Ranchi to AI
							products in development.
						</motion.p>
					</header>

					<ul className={classes.grid}>
						{caseStudies.map((c, i) => (
							<motion.li key={c.slug} {...enter(CARDS_AT + i * CARD_STEP, T.word)}>
								<a href={`/work/${c.slug}`} onClick={go(`/work/${c.slug}`)} className={classes.card}>
									<span className={classes.cardVisual} style={{ background: c.gradient }}>
										{c.hero.image ? (
											<img src={c.hero.image.src} alt="" width={c.hero.image.width} height={c.hero.image.height} loading="lazy" />
										) : (
											<span className={classes.cardTagline}>{c.tagline}</span>
										)}
									</span>
									<span className={classes.cardMeta}>
										<span>{c.sector}</span>
										<span className={classes.status}>{c.status}</span>
									</span>
									<span className={classes.cardName}>{displayName(c.name)}</span>
									<span className={classes.cardSummary}>{c.summary}</span>
									<span className={classes.cardLink} aria-hidden="true">
										Read the case study {'>'}
									</span>
								</a>
							</motion.li>
						))}
					</ul>
				</div>

				<WorkCta />
			</main>
			<div className={base.footerWrapper}>
				<Footer />
			</div>
		</div>
	);
}
