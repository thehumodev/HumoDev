import { MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/common';
import { Footer } from '@/components';
import { caseStudies } from '@/content/work';
import { displayName } from '../caseStudyPage/caseStudyPage';
import { useSmoothScroll } from '../caseStudyPage/useSmoothScroll';
import { WorkCta } from '../caseStudyPage/workCta';
import base from '../caseStudyPage/caseStudyPage.module.scss';
import classes from './workPage.module.scss';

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
				<header className={base.header}>
					<p className={base.eyebrow}>
						<span>Work</span>
						<span aria-hidden="true">·</span>
						<span className={base.eyebrowBold}>HUMO</span>
					</p>
					<h1 className={base.title}>
						Selected <span className={base.italic}>work</span>
					</h1>
					<p className={base.summary}>
						Brands, websites and apps we have designed and built with founders, from a coaching institute in Ranchi to
						AI products in development.
					</p>
				</header>

				<ul className={classes.grid}>
					{caseStudies.map((c) => (
						<li key={c.slug}>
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
						</li>
					))}
				</ul>

				<WorkCta />
			</main>
			<div className={base.footerWrapper}>
				<Footer />
			</div>
		</div>
	);
}
