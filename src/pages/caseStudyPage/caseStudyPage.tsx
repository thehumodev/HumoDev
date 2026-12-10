import { motion } from 'framer-motion';
import { MouseEvent } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Navbar } from '@/common';
import { Footer } from '@/components';
import { CaseStudy, getCaseStudy, nextCaseStudy } from '@/content/work';
import classes from './caseStudyPage.module.scss';
import { AnimatedWords, enter, Reveal, T, titleEnd } from './motion';
import { useSmoothScroll } from './useSmoothScroll';
import { WorkCta } from './workCta';

// Typographic apostrophe for display; the data keeps a straight one.
export const displayName = (name: string) => name.replace(/'/g, '’');

function Hero({ study, delay }: { study: CaseStudy; delay: number }) {
	const { hero, gradient } = study;
	return (
		<motion.div
			className={`${classes.hero} ${classes[`hero_${hero.kind}`]}`}
			style={{ background: gradient }}
			data-anim-hero=""
			initial={{ opacity: 0, y: 40 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay, duration: T.hero, ease: [0.22, 1, 0.36, 1] }}
		>
			{hero.kind === 'type' ? (
				<p className={classes.heroTagline}>{study.tagline ?? study.summary}</p>
			) : (
				hero.image && (
					<img
						className={classes.heroImage}
						src={hero.image.src}
						alt={hero.image.alt}
						width={hero.image.width}
						height={hero.image.height}
						fetchPriority="high"
					/>
				)
			)}
		</motion.div>
	);
}

export function CaseStudyPage() {
	const { slug = '' } = useParams();
	const study = getCaseStudy(slug);
	const navigate = useNavigate();
	useSmoothScroll(slug);

	if (!study) return <Navigate to="/work" replace />;
	const next = nextCaseStudy(study.slug);
	const name = displayName(study.name);
	const summaryAt = titleEnd(name) + T.summaryAfterTitle - T.word * 0.5;
	const factsAt = summaryAt + T.factsAfterSummary;
	const heroAt = factsAt + T.heroAfterFacts;

	const goNext = (e: MouseEvent<HTMLAnchorElement>) => {
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		e.preventDefault();
		navigate(`/work/${next.slug}`);
	};

	return (
		<div className={classes.page}>
			<Navbar frosted instant />
			{/* Keyed by slug so moving to the next case study replays the entrance. */}
			<main className={classes.main} key={study.slug}>
				<header className={classes.header}>
					<motion.nav aria-label="Breadcrumb" className={classes.breadcrumb} {...enter(T.breadcrumb)}>
						<Link to="/work">Work</Link>
						<span aria-hidden="true">/</span>
						<span aria-current="page">{name}</span>
					</motion.nav>
					<motion.p className={classes.eyebrow} {...enter(T.eyebrow)}>
						<span>Case study</span>
						<span aria-hidden="true">·</span>
						<span className={classes.eyebrowBold}>{study.sector}</span>
					</motion.p>
					<h1 className={classes.title}>
						<AnimatedWords text={name} start={T.title} />
					</h1>
					<motion.p className={classes.summary} {...enter(summaryAt)}>
						{study.summary}
					</motion.p>
					<motion.dl className={classes.facts} {...enter(factsAt)}>
						{study.facts.map((f) => (
							<div key={f.label} className={classes.fact}>
								<dt>{f.label}</dt>
								<dd>{f.value}</dd>
							</div>
						))}
					</motion.dl>
				</header>

				<Hero study={study} delay={heroAt} />

				<div className={classes.body}>
					<Reveal as="section" className={classes.block}>
						<h2 className={classes.blockHeading}>The challenge</h2>
						<div className={classes.blockText}>
							{study.challenge.map((p) => (
								<p key={p}>{p}</p>
							))}
						</div>
					</Reveal>

					<Reveal as="section" className={classes.block}>
						<h2 className={classes.blockHeading}>What we did</h2>
						<div className={classes.blockText}>
							<p>{study.whatWeDid.intro}</p>
							<ul className={classes.list}>
								{study.whatWeDid.items.map((item) => (
									<li key={item}>{item}</li>
								))}
							</ul>
						</div>
					</Reveal>
				</div>

				{study.gallery.length > 0 && (
					<section className={classes.gallery} aria-label={`${displayName(study.name)} screens`}>
						{study.gallery.map((img) => (
							<Reveal as="figure" key={img.src} className={classes.figure}>
								<img src={img.src} alt={img.alt} width={img.width} height={img.height} loading="lazy" decoding="async" />
								{img.caption && <figcaption>{img.caption}</figcaption>}
							</Reveal>
						))}
					</section>
				)}

				<div className={classes.body}>
					<Reveal as="section" className={classes.block}>
						<h2 className={classes.blockHeading}>The result</h2>
						<div className={classes.blockText}>
							{study.result.figure && (
								<p className={classes.figureStat}>
									<span className={classes.figureValue}>{study.result.figure}</span>
									<span className={classes.figureLabel}>{study.result.figureLabel}</span>
								</p>
							)}
							{study.result.text.map((p) => (
								<p key={p}>{p}</p>
							))}
						</div>
					</Reveal>
				</div>

				<Reveal>
					<a
						href={`/work/${next.slug}`}
						onClick={goNext}
						className={classes.next}
						data-next-case-study
						style={{ background: next.gradient }}
					>
						<span className={classes.nextLabel}>Next case study</span>
						<span className={classes.nextName}>{displayName(next.name)}</span>
						<span className={classes.nextSummary}>{next.summary}</span>
					</a>
				</Reveal>

				<Reveal>
					<WorkCta />
				</Reveal>
			</main>
			<div className={classes.footerWrapper}>
				<Footer />
			</div>
		</div>
	);
}
