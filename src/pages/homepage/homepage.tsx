import { Navbar } from '@/common';
import { Footer } from '@/components';
import { motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import classes from './homepage.module.scss';
import {
	AboutBodySection,
	AboutSection,
	ApproachSection,
	ContactSection,
	EVOLVE_GRADIENT,
	EvolveSection,
	HeroSection,
	LAUNCH_GRADIENT,
	LaunchSection,
	MeetTheTeamSection,
	PROJECT_GRADIENT,
	ProjectSection,
	SCALE_GRADIENT,
	ScaleSection,
	TEAM_MEMBER_COUNT,
	TeamHeroSection,
} from './sections';
import { getNavbarTintFromGradient } from '@/utils';
import { DECK_END_SPACE, PHONE_QUERY, useDeckSectionScroll, useMediaQuery } from '@/hooks';

const SECTIONS = [
	HeroSection,
	AboutSection,
	AboutBodySection,
	ProjectSection,
	LaunchSection,
	ScaleSection,
	EvolveSection,
	ApproachSection,
	MeetTheTeamSection,
	TeamHeroSection,
	ContactSection,
];
const SECTION_GRADIENTS: Record<number, string> = {
	3: PROJECT_GRADIENT,
	4: LAUNCH_GRADIENT,
	5: SCALE_GRADIENT,
	6: EVOLVE_GRADIENT,
};

// Jump-target keys for links that land mid-page (footer/navbar). Passed via
// the URL hash ('/#projects') so they survive new-tab opens and direct
// loads. The service cluster (indices 4-6) is deliberately not addressable:
// mounting directly into the cluster renders sibling gradients blended
// (getOpacity assumes the cluster is entered via a transition) — add those
// keys only together with cluster-aware mount handling.
const SECTION_INDEX = {
	hero: 0,
	about: 1,
	aboutBody: 2,
	projects: 3,
	approach: 7,
	team: 8,
	teamHero: 9,
	contact: 10,
} as const;
export type HomeSectionKey = keyof typeof SECTION_INDEX;

// Phone layout shows the founders one per screen inside the team section:
// scroll/swipe steps through them before the deck moves on (see `step`).
const TEAM_INDEX = SECTION_INDEX.team;
// Founder swap = card exit 0.18s + enter 0.3s (+0.08s text delay) in
// MeetTheTeamSection; hold input until it settles.
const TEAM_STEP_LOCK_MS = 600;

const sectionIndexFor = (key: string | undefined): number | undefined =>
	key === undefined ? undefined : (SECTION_INDEX as Record<string, number | undefined>)[key];

const WHEEL_THRESHOLD = 200; // ~2 wheel notches (Windows wheel ~100px/notch)
const TOUCH_THRESHOLD = 100;
const FADE_OUT_MS = 175;
const BLACK_GAP_MS = 50;
const FADE_IN_MS = 175;
const RESET_MS = 90;
const PARTIAL_FADE_AMOUNT = 0.3; // active section dims to 0.7 at full accumulation
// ServiceItemSection's internal gradient: 150ms delay + 500ms duration after its 'in' phase begins.
const SERVICE_GRADIENT_FADE_IN_MS = 650;

// Per-section entrance animation duration (ms) measured from when the section
// becomes active (or, for HeroSection, from mount). Scroll input stays locked
// for at least this long after each transition so users can't skip past a
// section before its animation finishes. Computed from each section's
// existing delay/duration constants:
//   0 HeroSection         — subtext+button at delay 3.5 + duration 0.5
//   1 AboutSection        — heading at delay 0.9 + duration 1.4
//   2 AboutBodySection    — last word "clarity." lands at 4.78 +
//                            WORD_DURATION 0.9, then button at +0.3 / 0.8
//                            (word-by-word with three 0.5s phrase gaps)
//   3 ProjectSection      — mac frame at delay 2.2 + duration 0.8
//   4-6 Launch/Scale/Evolve — ServiceItemSection BUTTON_DELAY 2.9 + 0.5
//   7 ApproachSection     — last word at 4.23 + WORD_DURATION 0.9
//   8 MeetTheTeamSection  — text col 3 at 2.4 + TEXT_DURATION 0.5
//   9 TeamHeroSection     — last word "why." at 3.15 + WORD_DURATION 0.6
//  10 ContactSection      — button at BUTTON_DELAY 1.5 + 0.5
const SECTION_ENTRANCE_MS = [
	2000, 1150, 3400, 1500, 1700, 1700, 1700, 2565, 1450, 1875, 1000,
];

type Phase = 'idle' | 'out' | 'in';

type HomePageProps = {
	/** True when the intro was skipped (SPA return to '/') — the navbar
	 * appears in place instead of replaying its 3.5s drop-in. */
	instantNav?: boolean;
};

export function HomePage({ instantNav = false }: HomePageProps) {
	const location = useLocation();
	const requestedSection = location.hash ? location.hash.slice(1) : undefined;
	// Captured once on mount — the page opens directly on the requested
	// section instead of flashing the hero first.
	const initialIndexRef = useRef(sectionIndexFor(requestedSection) ?? 0);
	const initialIndex = initialIndexRef.current;

	const [active, setActive] = useState(initialIndex);
	const [partial, setPartial] = useState(0);
	// Initial phase 'in' (not 'idle') keeps scroll locked while the first
	// section's entrance animation plays. A mount effect transitions to
	// 'idle' after SECTION_ENTRANCE_MS[0] elapses.
	const [phase, setPhase] = useState<Phase>('in');
	// Section indices the user has already activated and left. On revisit the
	// section snaps to its final state instead of replaying the entrance
	// cascade. Defaults to empty on every mount, so a full reload restores
	// the original first-time animations.
	const [seen, setSeen] = useState<Set<number>>(() => new Set());

	const accumulatorRef = useRef(0);
	const resetTimeoutRef = useRef<number | null>(null);
	const touchStartRef = useRef<number | null>(null);
	const activeRef = useRef(active);
	const phaseRef = useRef(phase);
	const prevActiveRef = useRef(active);
	// Sections taller than the screen (the hero on a landscape phone, …)
	// scroll inside themselves; input scrolls the active one to its end
	// before the deck moves on.
	const inner = useDeckSectionScroll(activeRef, DECK_END_SPACE);
	// Mirrors `seen` so the goTo callback (registered with empty deps and
	// captured by event handlers) always sees the current set when deciding
	// how long to hold the scroll lock for the incoming section.
	const seenRef = useRef<Set<number>>(new Set());
	const [pendingActive, setPendingActive] = useState(active);
	const [blueUnderlay, setBlueUnderlay] = useState(false);

	// Which founder the phone layout is showing (0..TEAM_MEMBER_COUNT-1).
	// Ignored above the phone breakpoint, where all three sit side by side.
	const isPhone = useMediaQuery(PHONE_QUERY);
	const isPhoneRef = useRef(isPhone);
	const [teamStep, setTeamStep] = useState(0);
	const teamStepRef = useRef(0);
	useEffect(() => {
		isPhoneRef.current = isPhone;
	}, [isPhone]);

	useEffect(() => {
		activeRef.current = active;
	}, [active]);
	useEffect(() => {
		phaseRef.current = phase;
	}, [phase]);
	useEffect(() => {
		seenRef.current = seen;
	}, [seen]);

	useEffect(() => {
		const lockMs = Math.max(FADE_IN_MS, SECTION_ENTRANCE_MS[initialIndex] ?? 0);
		const t = window.setTimeout(() => setPhase('idle'), lockMs);
		return () => clearTimeout(t);
		// eslint-disable-next-line react-hooks/exhaustive-deps -- initialIndex is fixed for the mount
	}, []);

	// Body scrolls normally now — page is tall enough for the footer to live below
	// the sticky section viewport.

	// `enterAtEnd`: arriving by stepping backwards — the team section opens on
	// its last founder so scrolling up retraces the same path.
	const goTo = useCallback((next: number, enterAtEnd = false) => {
		if (next < 0 || next >= SECTIONS.length) return;
		if (next === activeRef.current) return;
		if (phaseRef.current !== 'idle') return;

		const curr = activeRef.current;
		if (next === TEAM_INDEX) {
			const startStep = enterAtEnd ? TEAM_MEMBER_COUNT - 1 : 0;
			teamStepRef.current = startStep;
			setTeamStep(startStep);
		}
		const isBlueTransition = (curr === 3 && next === 4) || (curr === 4 && next === 3);

		accumulatorRef.current = 0;
		setPartial(0);
		prevActiveRef.current = curr;
		// Mark the section we're leaving as "seen" — on a future return it
		// will skip its entrance cascade.
		setSeen((s) => (s.has(curr) ? s : new Set(s).add(curr)));
		setPendingActive(next);
		setPhase('out');
		if (isBlueTransition) setBlueUnderlay(true);

		window.setTimeout(() => {
			inner.prepare(next, next < curr);
			setActive(next);
			setPhase('in');
		}, FADE_OUT_MS + BLACK_GAP_MS);

		// Hold 'in' until the incoming section's entrance animation finishes.
		// Already-seen sections snap to their final state instantly, so we
		// only need to hold for the wrapper fade-in.
		const lockMs = seenRef.current.has(next)
			? FADE_IN_MS
			: Math.max(FADE_IN_MS, SECTION_ENTRANCE_MS[next] ?? 0);
		window.setTimeout(
			() => {
				setPhase('idle');
			},
			FADE_OUT_MS + BLACK_GAP_MS + lockMs,
		);

		if (isBlueTransition) {
			// Hold underlay until launch's internal gradient is fully visible; otherwise black
			// shows through while launch fades in its own gradient.
			window.setTimeout(
				() => setBlueUnderlay(false),
				FADE_OUT_MS + BLACK_GAP_MS + SERVICE_GRADIENT_FADE_IN_MS,
			);
		}
	}, [inner]);

	// One unit of user navigation (wheel notch threshold, swipe, arrow key).
	// On a phone inside the team section it first steps between founders;
	// otherwise — or past the first/last founder — it moves the deck.
	const step = useCallback(
		(dir: 1 | -1) => {
			if (phaseRef.current !== 'idle') return;
			const curr = activeRef.current;
			if (curr === TEAM_INDEX && isPhoneRef.current) {
				const nextStep = teamStepRef.current + dir;
				if (nextStep >= 0 && nextStep < TEAM_MEMBER_COUNT) {
					accumulatorRef.current = 0;
					setPartial(0);
					teamStepRef.current = nextStep;
					setTeamStep(nextStep);
					setPhase('in');
					window.setTimeout(() => setPhase('idle'), TEAM_STEP_LOCK_MS);
					return;
				}
			}
			goTo(curr + dir, dir < 0);
		},
		[goTo],
	);

	// Section-jump requests arriving via the URL hash. On first mount `active`
	// already starts at the target (see initialIndexRef), so the jump no-ops;
	// this handles repeat navigations while the page is mounted (e.g. navbar
	// PROJECTS clicked from the homepage).
	useEffect(() => {
		if (!requestedSection) return;
		const target = sectionIndexFor(requestedSection);
		if (target === undefined) {
			// Only reachable via a typo'd key in footer/navbar link data.
			console.warn(`HomePage: unknown section key "${requestedSection}"`);
			return;
		}
		// goTo drops calls while a transition/entrance lock is running — poll
		// until the page goes idle. The active/target comparison must happen at
		// idle time, not here: a click during the first ~225ms of a transition
		// away from the target would read the stale pre-transition `active`.
		let prevPhase = phaseRef.current;
		let t: number;
		const tryJump = () => {
			const p = phaseRef.current;
			if (p === 'idle') {
				if (activeRef.current !== target) goTo(target);
				return;
			}
			// 'in' → 'out' between polls means a brand-new transition started,
			// which only user input can do (goTo requires idle) — their newer
			// intent wins, abandon the jump.
			if (prevPhase === 'in' && p === 'out') return;
			prevPhase = p;
			t = window.setTimeout(tryJump, 100);
		};
		t = window.setTimeout(tryJump, 0);
		return () => clearTimeout(t);
	}, [location.key, requestedSection, goTo]);

	// Wheel / trackpad
	useEffect(() => {
		const handle = (e: WheelEvent) => {
			if (inner.ignores(e)) return;
			// Animation lock: block ALL wheel scroll while phase isn't idle,
			// even on the last section. Without this, scrolling on the last
			// section during its entrance animation lets the browser advance
			// the page natively into the footer.
			if (phaseRef.current !== 'idle') {
				e.preventDefault();
				return;
			}

			const curr = activeRef.current;
			if (inner.wheel(e)) {
				accumulatorRef.current = 0;
				setPartial(0);
				return;
			}
			const atLast = curr >= SECTIONS.length - 1;
			// Release scroll lock once the user is on the last section and wants to
			// go further down (footer territory), or has already scrolled away from
			// the top — in both cases browser default scroll should handle it.
			if ((atLast && e.deltaY > 0) || window.scrollY > 0) return;

			e.preventDefault();

			accumulatorRef.current += e.deltaY;

			// Hard stop at top boundary (bottom is handled by the release above).
			if (accumulatorRef.current < 0 && curr <= 0) {
				accumulatorRef.current = 0;
				setPartial(0);
				return;
			}

			const progress = Math.min(Math.abs(accumulatorRef.current) / WHEEL_THRESHOLD, 1);
			setPartial(progress);

			if (Math.abs(accumulatorRef.current) >= WHEEL_THRESHOLD) {
				step(accumulatorRef.current > 0 ? 1 : -1);
			} else {
				if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
				resetTimeoutRef.current = window.setTimeout(() => {
					accumulatorRef.current = 0;
					setPartial(0);
				}, RESET_MS);
			}
		};
		window.addEventListener('wheel', handle, { passive: false });
		return () => window.removeEventListener('wheel', handle);
	}, [step, inner]);

	// Keyboard
	useEffect(() => {
		const handle = (e: KeyboardEvent) => {
			if (inner.ignores(e)) return;
			const isDown = e.key === 'ArrowDown' || e.key === 'PageDown';
			const isUp = e.key === 'ArrowUp' || e.key === 'PageUp';
			if (!isDown && !isUp) return;

			// Animation lock: block native arrow-key scroll while phase isn't
			// idle. preventDefault must run before the early return — otherwise
			// the browser handles the keystroke and pages down to the footer.
			if (phaseRef.current !== 'idle') {
				e.preventDefault();
				return;
			}

			const curr = activeRef.current;
			const atLast = curr >= SECTIONS.length - 1;
			if (inner.key(e, isDown ? 1 : -1)) return;

			// Same release rules as wheel — allow native scroll to take over when
			// moving past the last section or when the footer is already in view.
			if (isDown) {
				if (atLast || window.scrollY > 0) return;
				e.preventDefault();
				step(1);
			} else {
				if (window.scrollY > 0) return;
				e.preventDefault();
				step(-1);
			}
		};
		window.addEventListener('keydown', handle);
		return () => window.removeEventListener('keydown', handle);
	}, [step, inner]);

	// Touch
	useEffect(() => {
		const onStart = (e: TouchEvent) => {
			if (inner.ignores(e)) {
				touchStartRef.current = null;
				return;
			}
			touchStartRef.current = e.touches[0].clientY;
			accumulatorRef.current = 0;
			inner.touchStart(e);
		};
		const onMove = (e: TouchEvent) => {
			if (touchStartRef.current === null) return;
			// Two fingers = pinch-zoom: leave it to the browser, even mid-lock.
			if (e.touches.length > 1) {
				inner.touchMove(e, 0);
				return;
			}

			// Animation lock: block touch scroll while phase isn't idle.
			if (phaseRef.current !== 'idle') {
				e.preventDefault();
				return;
			}

			const curr = activeRef.current;
			const atLast = curr >= SECTIONS.length - 1;
			const delta = touchStartRef.current - e.touches[0].clientY;

			// A gesture that scrolls the active section never moves the deck.
			if (inner.touchMove(e, delta) !== 'deck') {
				accumulatorRef.current = 0;
				setPartial(0);
				return;
			}

			// Release touch scroll past last section or when footer is in view.
			if ((atLast && delta > 0) || window.scrollY > 0) {
				accumulatorRef.current = 0;
				setPartial(0);
				return;
			}

			e.preventDefault();
			accumulatorRef.current = delta;

			if (delta < 0 && curr <= 0) {
				setPartial(0);
				return;
			}
			const progress = Math.min(Math.abs(delta) / TOUCH_THRESHOLD, 1);
			setPartial(progress);
		};
		const onEnd = () => {
			const kind = inner.touchEnd();
			if (phaseRef.current !== 'idle' || touchStartRef.current === null || kind !== 'deck') {
				touchStartRef.current = null;
				accumulatorRef.current = 0;
				setPartial(0);
				return;
			}
			const delta = accumulatorRef.current;
			if (Math.abs(delta) >= TOUCH_THRESHOLD) {
				step(delta > 0 ? 1 : -1);
			} else {
				accumulatorRef.current = 0;
				setPartial(0);
			}
			touchStartRef.current = null;
		};
		window.addEventListener('touchstart', onStart);
		window.addEventListener('touchmove', onMove, { passive: false });
		window.addEventListener('touchend', onEnd);
		return () => {
			window.removeEventListener('touchstart', onStart);
			window.removeEventListener('touchmove', onMove);
			window.removeEventListener('touchend', onEnd);
		};
	}, [step, inner]);

	const SERVICE_CLUSTER_START = 4;
	const SERVICE_CLUSTER_END = 6;
	const inCluster = (idx: number) => idx >= SERVICE_CLUSTER_START && idx <= SERVICE_CLUSTER_END;

	const getOpacity = (i: number): number => {
		if (inCluster(i)) {
			// Exiting the cluster: fade out during 'out' instead of snapping at 'in'.
			if (phase === 'out' && inCluster(active) && !inCluster(pendingActive)) return 0;
			// Entering the cluster: only the target (active) fades in. Keep the other
			// cluster siblings at 0 during the 'in' phase so we don't see their gradients
			// bleed through before the active one reaches full opacity.
			if (phase === 'in' && !inCluster(prevActiveRef.current) && inCluster(active) && i !== active) {
				return 0;
			}
			if (!inCluster(active)) return 0;
			if (i === active) return 1 - partial * PARTIAL_FADE_AMOUNT;
			return 1;
		}
		if (i !== active) return 0;
		if (phase === 'out') return 0;
		if (phase === 'in') return 1;
		return 1 - partial * PARTIAL_FADE_AMOUNT;
	};

	const getDuration = (i: number): number => {
		// When exiting the cluster, snap non-active cluster sections to 0 instantly so they
		// don't bleed through as the active one fades — avoids color mixing during transition.
		if (
			phase === 'out' &&
			inCluster(active) &&
			!inCluster(pendingActive) &&
			inCluster(i) &&
			i !== active
		) {
			return 0;
		}
		if (phase === 'out') return FADE_OUT_MS / 1000;
		if (phase === 'in') return FADE_IN_MS / 1000;
		return 0.15;
	};

	return (
		<div className={classes.pageContainer}>
			<div className={classes.viewport}>
				{blueUnderlay && (
					<div className={classes.transitionUnderlay} style={{ background: LAUNCH_GRADIENT }} />
				)}
				{SECTIONS.map((Section, i) => {
				const isActive = i === active;
				const isGradientExpanded = inCluster(i) && active >= i;
				const hasBeenSeen = seen.has(i);
				let content: React.ReactNode;
				if (i === 1) content = <AboutSection isActive={isActive} hasBeenSeen={hasBeenSeen} />;
				else if (i === 2) content = <AboutBodySection isActive={isActive} hasBeenSeen={hasBeenSeen} />;
				else if (i === 3) content = <ProjectSection isActive={isActive} hasBeenSeen={hasBeenSeen} />;
				else if (i === 4) content = <LaunchSection isActive={isActive} isGradientExpanded={isGradientExpanded} hasBeenSeen={hasBeenSeen} />;
				else if (i === 5) content = <ScaleSection isActive={isActive} isGradientExpanded={isGradientExpanded} hasBeenSeen={hasBeenSeen} />;
				else if (i === 6) content = <EvolveSection isActive={isActive} isGradientExpanded={isGradientExpanded} hasBeenSeen={hasBeenSeen} />;
				else if (i === 7) content = <ApproachSection isActive={isActive} hasBeenSeen={hasBeenSeen} />;
				else if (i === 8) content = <MeetTheTeamSection isActive={isActive} hasBeenSeen={hasBeenSeen} singleIndex={isPhone ? teamStep : undefined} />;
				else if (i === 9) content = <TeamHeroSection isActive={isActive} hasBeenSeen={hasBeenSeen} />;
				else if (i === 10) content = <ContactSection isActive={isActive} hasBeenSeen={hasBeenSeen} />;
				else content = <Section hasBeenSeen={hasBeenSeen} />;
				return (
					<motion.div
						key={i}
						ref={inner.sectionRef(i)}
						className={`${classes.section} ${i !== 0 ? classes.centered : ''} ${i === 0 ? classes.heroWide : ''} ${i === 1 ? classes.aboutWide : ''} ${i === 2 ? classes.aboutBodyWide : ''} ${i === 7 ? classes.approachWide : ''} ${i === 8 ? classes.teamWide : ''} ${i === 9 ? classes.teamHeroWide : ''} ${i === 10 ? classes.contactWide : ''}`}
						style={{
							transition: 'none',
							pointerEvents: isActive && phase === 'idle' ? 'auto' : 'none',
						}}
						initial={{ opacity: i === initialIndex ? 1 : 0 }}
						animate={{ opacity: getOpacity(i) }}
						transition={{ duration: getDuration(i), ease: 'linear' }}
					>
						<div className={classes.sectionInner}>{content}</div>
					</motion.div>
				);
			})}
			</div>
			<div className={classes.footerWrapper}>
				<Footer />
			</div>
			<Navbar
				frosted={active > 0}
				instant={instantNav}
				onService={inCluster(active) || active === 3}
				buttonTint={SECTION_GRADIENTS[active] ? getNavbarTintFromGradient(SECTION_GRADIENTS[active]) : undefined}
			/>
		</div>
	);
}
