import Lenis from 'lenis';
import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { Navbar } from '@/common';
import { Button, Footer } from '@/components';
import classes from './founderAccordsPage.module.scss';

const INTRODUCTIONS_URL = 'https://chat.whatsapp.com/FSGeUOm0E9V5ONqMJkaoL6';

// Hero sequence mirrors the about page: eyebrow → words, with the dramatic
// beat before the italic key word ("before") → subline → CTA.
const EYEBROW_LABEL_DELAY = 0.075;
const FA_DELAY = 0.25;
const GIVE_DELAY = 0.525;
const BEFORE_DELAY = 0.925;
const YOU_DELAY = 1.325;
const TAKE_DELAY = 1.475;
const SUBLINE_DELAY = 1.925;
const CTA_DELAY = 2.175;

const WORD_DURATION = 0.5;
const EYEBROW_DURATION = 0.4;
const SUBTEXT_DURATION = 0.425;
const EASE = [0.22, 1, 0.36, 1] as const;

const blurInit = { opacity: 0, y: 20, filter: 'blur(12px)' };
const blurAnim = { opacity: 1, y: 0, filter: 'blur(0px)' };

const TIERS = [
	{
		index: '01 /',
		name: 'Open Founders',
		text: "Where everyone starts. Introduce yourself, share what you're stuck on, and see how the place works.",
	},
	{
		index: '02 /',
		name: 'Core Founders',
		text: 'We watch the open room for founders who sharpen it. After a few weeks of that, we ask them in.',
	},
	{
		index: '03 /',
		name: 'Elite Founders',
		text: "The inner circle. There's no application for this one. We come to you.",
	},
];

export function FounderAccordsPage() {
	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	useEffect(() => {
		// Direct loads get this from the route's static HTML (see
		// scripts/build-og-pages.mjs) — this covers SPA navigations.
		const previous = document.title;
		document.title = 'FounderAccords — A HUMO venture';
		return () => {
			document.title = previous;
		};
	}, []);

	useEffect(() => {
		// Smooth wheel/touch scrolling via Lenis — same tuning as the about page.
		const lenis = new Lenis({
			duration: 0.9,
			easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
			smoothWheel: true,
		});
		let rafId: number;
		const raf = (time: number) => {
			lenis.raf(time);
			rafId = requestAnimationFrame(raf);
		};
		rafId = requestAnimationFrame(raf);
		return () => {
			cancelAnimationFrame(rafId);
			lenis.destroy();
		};
	}, []);

	return (
		<div className={classes.page}>
			<Navbar frosted instant />
			<main className={classes.main}>
				<section className={classes.hero}>
					<div className={classes.heroContent}>
						<div className={classes.eyebrow}>
							<motion.span
								className={classes.eyebrowLabel}
								initial={blurInit}
								animate={blurAnim}
								transition={{ delay: EYEBROW_LABEL_DELAY, duration: EYEBROW_DURATION, ease: EASE }}
							>
								From HUMO Group
							</motion.span>
							<motion.span
								className={classes.eyebrowBold}
								initial={blurInit}
								animate={blurAnim}
								transition={{ delay: FA_DELAY, duration: EYEBROW_DURATION, ease: EASE }}
							>
								FounderAccords
							</motion.span>
						</div>

						<h1 className={classes.heading}>
							<motion.span
								className={`${classes.word} ${classes.gradientWord} ${classes.gradientStart}`}
								initial={blurInit}
								animate={blurAnim}
								transition={{ delay: GIVE_DELAY, duration: WORD_DURATION, ease: EASE }}
							>
								Give
							</motion.span>{' '}
							<motion.span
								className={`${classes.word} ${classes.italic}`}
								initial={blurInit}
								animate={blurAnim}
								transition={{ delay: BEFORE_DELAY, duration: WORD_DURATION, ease: EASE }}
							>
								before
							</motion.span>{' '}
							<motion.span
								className={`${classes.word} ${classes.gradientWord} ${classes.gradientMid}`}
								initial={blurInit}
								animate={blurAnim}
								transition={{ delay: YOU_DELAY, duration: WORD_DURATION, ease: EASE }}
							>
								you
							</motion.span>{' '}
							<motion.span
								className={`${classes.word} ${classes.gradientWord} ${classes.gradientEnd}`}
								initial={blurInit}
								animate={blurAnim}
								transition={{ delay: TAKE_DELAY, duration: WORD_DURATION, ease: EASE }}
							>
								take.
							</motion.span>
						</h1>

						<motion.p
							className={classes.subtext}
							initial={blurInit}
							animate={blurAnim}
							transition={{ delay: SUBLINE_DELAY, duration: SUBTEXT_DURATION, ease: EASE }}
						>
							The principle our founder community runs on, the reason it's worth
							being&nbsp;in. Founders share what they know before they ask what they need.
						</motion.p>

						<motion.div
							className={classes.heroCta}
							initial={blurInit}
							animate={blurAnim}
							transition={{ delay: CTA_DELAY, duration: SUBTEXT_DURATION, ease: EASE }}
						>
							<Button
								as="link"
								size="md"
								variant="pop-up"
								className={classes.cta}
								href={INTRODUCTIONS_URL}
								target="_blank"
							>
								Join the Introductions group
							</Button>
						</motion.div>
					</div>
				</section>

				<section className={classes.section}>
					<div className={classes.inner}>
						<span className={classes.label}>Standard</span>
						<div className={classes.row}>
							<h2 className={classes.sectionHeading}>The standard of the room is the product.</h2>
							<p className={classes.body}>
								We don't ask for your deck. We ask what you've built, what you've learned, and what
								you'd bring to the room before you take from it. That's the whole filter.
							</p>
						</div>
					</div>
				</section>

				<section className={classes.section}>
					<div className={classes.inner}>
						<span className={classes.label}>Structure</span>
						<div className={classes.row}>
							<h2 className={classes.sectionHeading}>How the room works.</h2>
							<p className={classes.body}>
								Anyone who's building can join. The tiers above that aren't applied for; we notice
								founders over time and invite them up.
							</p>
						</div>
						<div className={classes.cards}>
							{TIERS.map((tier) => (
								<div key={tier.name} className={classes.card}>
									<span className={classes.cardIndex}>{tier.index}</span>
									<h3 className={classes.cardTitle}>{tier.name}</h3>
									<p className={classes.cardBody}>{tier.text}</p>
								</div>
							))}
						</div>
					</div>
				</section>

				<section className={classes.section}>
					<div className={classes.joinInner}>
						<span className={classes.label}>Introductions</span>
						<h2 className={classes.joinHeading}>Start in Introductions.</h2>
						<p className={classes.joinBody}>
							Join the Introductions group and tell the room who you are and what you're building.
							One of us will welcome you personally within 48 hours, and from there, you're in.
						</p>
						<div className={classes.joinCta}>
							<Button
								as="link"
								size="md"
								variant="pop-up"
								className={classes.cta}
								href={INTRODUCTIONS_URL}
								target="_blank"
							>
								Join the Introductions group
							</Button>
						</div>
					</div>
				</section>
			</main>
			<div className={classes.footerWrapper}>
				<Footer />
			</div>
		</div>
	);
}
