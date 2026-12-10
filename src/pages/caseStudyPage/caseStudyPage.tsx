import { MouseEvent } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Navbar } from '@/common';
import { Footer } from '@/components';
import { CaseStudy, getCaseStudy, nextCaseStudy } from '@/content/work';
import classes from './caseStudyPage.module.scss';
import { useSmoothScroll } from './useSmoothScroll';
import { WorkCta } from './workCta';

// Typographic apostrophe for display; the data keeps a straight one.
export const displayName = (name: string) => name.replace(/'/g, '’');

function Hero({ study }: { study: CaseStudy }) {
	const { hero, gradient } = study;
	return (
		<div className={`${classes.hero} ${classes[`hero_${hero.kind}`]}`} style={{ background: gradient }}>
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
		</div>
	);
}

export function CaseStudyPage() {
	const { slug = '' } = useParams();
	const study = getCaseStudy(slug);
	const navigate = useNavigate();
	useSmoothScroll(slug);

	if (!study) return <Navigate to="/work" replace />;
	const next = nextCaseStudy(study.slug);

	const goNext = (e: MouseEvent<HTMLAnchorElement>) => {
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		e.preventDefault();
		navigate(`/work/${next.slug}`);
	};

	return (
		<div className={classes.page}>
			<Navbar frosted instant />
			<main className={classes.main}>
				<header className={classes.header}>
					<nav aria-label="Breadcrumb" className={classes.breadcrumb}>
						<Link to="/work">Work</Link>
						<span aria-hidden="true">/</span>
						<span aria-current="page">{displayName(study.name)}</span>
					</nav>
					<p className={classes.eyebrow}>
						<span>Case study</span>
						<span aria-hidden="true">·</span>
						<span className={classes.eyebrowBold}>{study.sector}</span>
					</p>
					<h1 className={classes.title}>{displayName(study.name)}</h1>
					<p className={classes.summary}>{study.summary}</p>
					<dl className={classes.facts}>
						{study.facts.map((f) => (
							<div key={f.label} className={classes.fact}>
								<dt>{f.label}</dt>
								<dd>{f.value}</dd>
							</div>
						))}
					</dl>
				</header>

				<Hero study={study} />

				<div className={classes.body}>
					<section className={classes.block}>
						<h2 className={classes.blockHeading}>The challenge</h2>
						<div className={classes.blockText}>
							{study.challenge.map((p) => (
								<p key={p}>{p}</p>
							))}
						</div>
					</section>

					<section className={classes.block}>
						<h2 className={classes.blockHeading}>What we did</h2>
						<div className={classes.blockText}>
							<p>{study.whatWeDid.intro}</p>
							<ul className={classes.list}>
								{study.whatWeDid.items.map((item) => (
									<li key={item}>{item}</li>
								))}
							</ul>
						</div>
					</section>
				</div>

				{study.gallery.length > 0 && (
					<section className={classes.gallery} aria-label={`${displayName(study.name)} screens`}>
						{study.gallery.map((img) => (
							<figure key={img.src} className={classes.figure}>
								<img src={img.src} alt={img.alt} width={img.width} height={img.height} loading="lazy" decoding="async" />
								{img.caption && <figcaption>{img.caption}</figcaption>}
							</figure>
						))}
					</section>
				)}

				<div className={classes.body}>
					<section className={classes.block}>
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
					</section>
				</div>

				<a href={`/work/${next.slug}`} onClick={goNext} className={classes.next} data-next-case-study style={{ background: next.gradient }}>
					<span className={classes.nextLabel}>Next case study</span>
					<span className={classes.nextName}>{displayName(next.name)}</span>
					<span className={classes.nextSummary}>{next.summary}</span>
				</a>

				<WorkCta />
			</main>
			<div className={classes.footerWrapper}>
				<Footer />
			</div>
		</div>
	);
}
