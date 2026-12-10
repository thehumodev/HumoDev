import { motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from '@/common';
import { DECK_END_SPACE, useDeckSectionScroll } from '@/hooks';
import { Footer } from '@/components';
import {
	ApproachSection,
	ContactSection,
	EVOLVE_GRADIENT,
	EvolveSection,
	LAUNCH_GRADIENT,
	LaunchSection,
	SCALE_GRADIENT,
	ScaleSection,
} from '@/pages/homepage/sections';
import { getNavbarTintFromGradient } from '@/utils';
import classes from './servicesPage.module.scss';
import { HeroSection } from './sections';

// Section-lock page. Same mechanics as HomePage but trimmed:
// - cluster covers service sections (Launch/Scale/Evolve) for gradient crossfade
// - blueUnderlay smooths the approach→launch jump from black to blue
// - footer sits below the sticky viewport; wheel/touch release on the last section
const SECTIONS = [
	HeroSection, // 0
	ApproachSection, // 1
	LaunchSection, // 2
	ScaleSection, // 3
	EvolveSection, // 4
	ContactSection, // 5
];

const SECTION_GRADIENTS: Record<number, string> = {
	2: LAUNCH_GRADIENT,
	3: SCALE_GRADIENT,
	4: EVOLVE_GRADIENT,
};

const SERVICE_CLUSTER_START = 2;
const SERVICE_CLUSTER_END = 4;
const inCluster = (idx: number) => idx >= SERVICE_CLUSTER_START && idx <= SERVICE_CLUSTER_END;

const WHEEL_THRESHOLD = 200;
const TOUCH_THRESHOLD = 100;
const FADE_OUT_MS = 175;
const BLACK_GAP_MS = 50;
const FADE_IN_MS = 175;
const RESET_MS = 90;
const PARTIAL_FADE_AMOUNT = 0.3;
const SERVICE_GRADIENT_FADE_IN_MS = 650;

// Per-section entrance animation duration (ms) from `isActive` flipping to
// true until the last child animation ends. Scroll input stays locked for
// at least this long after each transition so users can't skip past a
// section before its animation completes. Computed from each section's
// own delay/duration constants:
//   0 HeroSection      — TOGETHER_DELAY 2.16 + WORD_DURATION 0.9
//   1 ApproachSection  — last word "together." at 4.23 + WORD_DURATION 0.9
//   2 LaunchSection    — BUTTON_DELAY 2.9 + 0.5 (pop-up reveal)
//   3 ScaleSection     — same shape as LaunchSection
//   4 EvolveSection    — same
//   5 ContactSection   — BUTTON_DELAY 1.5 + 0.5
const SECTION_ENTRANCE_MS = [1530, 2565, 1700, 1700, 1700, 1000];

type Phase = 'idle' | 'out' | 'in';

export function ServicesPage() {
	const [active, setActive] = useState(0);
	const [partial, setPartial] = useState(0);
	// Initial phase 'in' (not 'idle') keeps scroll locked while the first
	// section's entrance animation plays. A mount effect transitions to
	// 'idle' after SECTION_ENTRANCE_MS[0] elapses.
	const [phase, setPhase] = useState<Phase>('in');
	// Section indices already activated and left. On revisit the section
	// snaps to its final state instead of replaying the entrance cascade.
	// Defaults to empty on every mount.
	const [seen, setSeen] = useState<Set<number>>(() => new Set());

	const accumulatorRef = useRef(0);
	const resetTimeoutRef = useRef<number | null>(null);
	const touchStartRef = useRef<number | null>(null);
	const activeRef = useRef(active);
	// Sections taller than the screen scroll inside themselves; input scrolls
	// the active one to its end before the deck moves on.
	const inner = useDeckSectionScroll(activeRef, DECK_END_SPACE);
	const phaseRef = useRef(phase);
	const prevActiveRef = useRef(active);
	// Mirrors `seen` so goTo (empty-deps useCallback) always sees the
	// current set when deciding scroll-lock duration for the next section.
	const seenRef = useRef<Set<number>>(new Set());
	const [pendingActive, setPendingActive] = useState(active);
	const [blueUnderlay, setBlueUnderlay] = useState(false);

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
		window.scrollTo(0, 0);
		const lockMs = Math.max(FADE_IN_MS, SECTION_ENTRANCE_MS[0] ?? 0);
		const t = window.setTimeout(() => setPhase('idle'), lockMs);
		return () => clearTimeout(t);
	}, []);

	const goTo = useCallback((next: number) => {
		if (next < 0 || next >= SECTIONS.length) return;
		if (next === activeRef.current) return;
		if (phaseRef.current !== 'idle') return;

		const curr = activeRef.current;
		// The underlay's LAUNCH_GRADIENT is only visually correct for the
		// approach → launch direction. Scrolling back into the cluster from
		// contact (contact → evolve) would also be an "entering cluster" event,
		// but evolve uses a brown gradient — a blue underlay behind it would
		// look wrong. So restrict to the single specific transition.
		const isApproachToLaunch = curr === 1 && next === 2;

		accumulatorRef.current = 0;
		setPartial(0);
		prevActiveRef.current = curr;
		// Mark the section we're leaving as "seen" — entrance cascade
		// will be short-circuited on a future return.
		setSeen((s) => (s.has(curr) ? s : new Set(s).add(curr)));
		setPendingActive(next);
		setPhase('out');

		window.setTimeout(() => {
			inner.prepare(next, next < curr);
			setActive(next);
			setPhase('in');
		}, FADE_OUT_MS + BLACK_GAP_MS);

		// Hold 'in' until the incoming section's entrance animation finishes
		// — keeps scroll input locked while text/cards are still appearing.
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

		if (isApproachToLaunch) {
			// Delay underlay turn-on until after the black gap so it fades in WITH
			// the incoming launch wrapper (not while approach is still fading out).
			window.setTimeout(() => setBlueUnderlay(true), FADE_OUT_MS + BLACK_GAP_MS);
			// Hold until launch's internal gradient has fully ramped in, then release.
			window.setTimeout(
				() => setBlueUnderlay(false),
				FADE_OUT_MS + BLACK_GAP_MS + SERVICE_GRADIENT_FADE_IN_MS,
			);
		}
	}, [inner]);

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
			if ((atLast && e.deltaY > 0) || window.scrollY > 0) return;

			e.preventDefault();

			accumulatorRef.current += e.deltaY;

			if (accumulatorRef.current < 0 && curr <= 0) {
				accumulatorRef.current = 0;
				setPartial(0);
				return;
			}

			const progress = Math.min(Math.abs(accumulatorRef.current) / WHEEL_THRESHOLD, 1);
			setPartial(progress);

			if (Math.abs(accumulatorRef.current) >= WHEEL_THRESHOLD) {
				const dir = accumulatorRef.current > 0 ? 1 : -1;
				goTo(curr + dir);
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
	}, [goTo, inner]);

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

			if (isDown) {
				if (atLast || window.scrollY > 0) return;
				e.preventDefault();
				goTo(curr + 1);
			} else {
				if (window.scrollY > 0) return;
				e.preventDefault();
				goTo(curr - 1);
			}
		};
		window.addEventListener('keydown', handle);
		return () => window.removeEventListener('keydown', handle);
	}, [goTo, inner]);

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
			const curr = activeRef.current;
			const delta = accumulatorRef.current;
			if (Math.abs(delta) >= TOUCH_THRESHOLD) {
				const dir = delta > 0 ? 1 : -1;
				goTo(curr + dir);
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
	}, [goTo, inner]);

	const getOpacity = (i: number): number => {
		if (inCluster(i)) {
			if (phase === 'out' && inCluster(active) && !inCluster(pendingActive)) return 0;
			if (
				phase === 'in' &&
				!inCluster(prevActiveRef.current) &&
				inCluster(active) &&
				i !== active
			) {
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
				{/* Blue underlay smooths the approach↔launch crossfade by revealing the launch
				    gradient behind the sections while approach fades out and launch's own
				    internal gradient is still ramping up. Fading opacity (not conditional
				    render) avoids a hard pop when it appears/disappears. */}
				<motion.div
					className={classes.transitionUnderlay}
					style={{ background: LAUNCH_GRADIENT }}
					initial={{ opacity: 0 }}
					animate={{ opacity: blueUnderlay ? 1 : 0 }}
					// Fade in matches the launch wrapper's FADE_IN_MS (0.35s) so the
					// blue comes in as one movement alongside the section; fade out
					// 0.6s so the dissolve behind the full launch gradient is gentle.
					transition={{ duration: blueUnderlay ? 0.175 : 0.3, ease: 'easeOut' }}
				/>
				{SECTIONS.map((_, i) => {
					const isActive = i === active;
					const isGradientExpanded = inCluster(i) && active >= i;
					const hasBeenSeen = seen.has(i);
					let content: React.ReactNode;
					if (i === 0) content = <HeroSection isActive={isActive} hasBeenSeen={hasBeenSeen} />;
					else if (i === 1) content = <ApproachSection isActive={isActive} hasBeenSeen={hasBeenSeen} />;
					else if (i === 2)
						content = <LaunchSection isActive={isActive} isGradientExpanded={isGradientExpanded} hasBeenSeen={hasBeenSeen} />;
					else if (i === 3)
						content = <ScaleSection isActive={isActive} isGradientExpanded={isGradientExpanded} hasBeenSeen={hasBeenSeen} />;
					else if (i === 4)
						content = <EvolveSection isActive={isActive} isGradientExpanded={isGradientExpanded} hasBeenSeen={hasBeenSeen} />;
					else content = <ContactSection isActive={isActive} hasBeenSeen={hasBeenSeen} />;

					return (
						<motion.div
							key={i}
							ref={inner.sectionRef(i)}
							className={`${classes.section} ${classes.centered}`}
							style={{
								transition: 'none',
								pointerEvents: isActive && phase === 'idle' ? 'auto' : 'none',
							}}
							initial={{ opacity: i === 0 ? 1 : 0 }}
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
				frosted
				instant
				onService={inCluster(active)}
				buttonTint={
					SECTION_GRADIENTS[active]
						? getNavbarTintFromGradient(SECTION_GRADIENTS[active])
						: undefined
				}
			/>
		</div>
	);
}
