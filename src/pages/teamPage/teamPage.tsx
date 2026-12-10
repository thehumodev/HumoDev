import { motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from '@/common';
import { useDeckSectionScroll } from '@/hooks';
import { Footer } from '@/components';
import classes from './teamPage.module.scss';
import {
	FounderHeroSection,
	FounderMKPSection,
	FounderOKSection,
	FounderPairSection,
	HeroSection,
	QuoteSection,
	TeamPhilosophySection,
} from './sections';

// Section-locked page like ServicesPage: each viewport is one section, wheel
// and arrow keys advance one section at a time, footer reachable only from
// the last section. Mirrors the established pattern across /services so the
// team page feels native to the site rather than a one-off scroll page.
//
// Two layouts depending on viewport width:
//   • >1024 (PAIR_BREAKPOINT below): OK + MKP share a single split-screen
//     section — 5 sections total.
//   • ≤1024: each founder gets their own viewport like UQ does — 6 sections
//     total, with OK and MKP rendered separately.
const SECTIONS_PAIRED = [
	HeroSection, // 0 — Three Founders, one Vision
	QuoteSection, // 1 — "The gap between affordable and great…"
	FounderHeroSection, // 2 — UQ alone (full-width)
	FounderPairSection, // 3 — OK + MKP (split-screen)
	TeamPhilosophySection, // 4 — "We care about what we build…"
] as const;

const SECTIONS_SEPARATE = [
	HeroSection, // 0 — Three Founders, one Vision
	QuoteSection, // 1 — "The gap between affordable and great…"
	FounderHeroSection, // 2 — UQ alone
	FounderOKSection, // 3 — OK alone
	FounderMKPSection, // 4 — MKP alone
	TeamPhilosophySection, // 5 — "We care about what we build…"
] as const;

// Below this width the paired OK/MKP layout flips to separate full-width
// sections — matches the layout cut in the Figma reference.
const PAIR_BREAKPOINT = 1024;

const WHEEL_THRESHOLD = 200;
const TOUCH_THRESHOLD = 100;
const FADE_OUT_MS = 175;
const BLACK_GAP_MS = 50;
const FADE_IN_MS = 175;
const RESET_MS = 90;
const PARTIAL_FADE_AMOUNT = 0.3;

// How long each section's internal entrance animation runs (in ms) from the
// moment its `isActive` prop flips to true. Scroll input stays locked until
// this elapses, so users can't skip past a section before its animation
// finishes. Computed from each section's existing delay/duration constants:
//   0 HeroSection           — last title word "Vision" lands at 2.41 +
//                              WORD_DURATION 0.9 (word-by-word reveal with
//                              a 0.85s phrase gap before "one Vision")
//   1 QuoteSection          — last word "ignore." lands at 2.70 +
//                              WORD_DURATION 0.9 (word-by-word reveal with
//                              a 0.5s phrase gap before "was too…")
//   2 FounderHeroSection    — DESC_DELAY 0.6 + ENTER_DURATION 1.0
//   3 FounderPairSection    — same + max delayOffset 0.15
//   4 TeamPhilosophySection — INITIAL_DELAY 0.6 + last word delay 3.15 +
//                              WORD_DURATION 0.6 (relative to mount)
const ENTRANCE_MS_PAIRED = [1655, 1800, 800, 875, 1875];

// Mobile-separate layout — single-founder sections use the same timing as
// FounderHeroSection (no pair stagger). TeamPhilosophy shifts to index 5.
const ENTRANCE_MS_SEPARATE = [1655, 1800, 800, 800, 800, 1875];

type Phase = 'idle' | 'out' | 'in';

export function TeamPage() {
	const [active, setActive] = useState(0);
	const [partial, setPartial] = useState(0);
	// Initial phase is 'in' (not 'idle') so scroll input is locked while the
	// first section's entrance animation plays. A mount effect transitions
	// to 'idle' after SECTION_ENTRANCE_MS[0] elapses.
	const [phase, setPhase] = useState<Phase>('in');
	// Section indices already activated and left. On revisit the section
	// snaps to its final state instead of replaying the entrance cascade.
	// Defaults to empty on every mount — a full reload restores the
	// first-time animations.
	const [seen, setSeen] = useState<Set<number>>(() => new Set());

	// Tracks whether the page should use the paired (desktop) or separate
	// (mobile) section layout. Flips when the viewport crosses
	// PAIR_BREAKPOINT, which adds/removes a section from the array.
	const [isPair, setIsPair] = useState<boolean>(() =>
		typeof window !== 'undefined' ? window.innerWidth > PAIR_BREAKPOINT : true,
	);
	const SECTIONS = isPair ? SECTIONS_PAIRED : SECTIONS_SEPARATE;
	const SECTION_ENTRANCE_MS = isPair ? ENTRANCE_MS_PAIRED : ENTRANCE_MS_SEPARATE;

	const accumulatorRef = useRef(0);
	const resetTimeoutRef = useRef<number | null>(null);
	const touchStartRef = useRef<number | null>(null);
	const activeRef = useRef(active);
	// Sections taller than the screen scroll inside themselves; input scrolls
	// the active one to its end before the deck moves on.
	const inner = useDeckSectionScroll(activeRef);
	const phaseRef = useRef(phase);
	// SECTIONS and SECTION_ENTRANCE_MS swap with `isPair`; the wheel /
	// keyboard / touch handlers below are registered once and capture their
	// closures, so we route through refs to make sure they always see the
	// current layout's values.
	const sectionsLengthRef = useRef(SECTIONS.length);
	const sectionEntranceMsRef = useRef(SECTION_ENTRANCE_MS);
	// Mirrors `seen` so the goTo callback (empty-deps useCallback) always
	// reads the current set when deciding the scroll-lock duration.
	const seenRef = useRef<Set<number>>(new Set());

	useEffect(() => {
		activeRef.current = active;
	}, [active]);
	useEffect(() => {
		phaseRef.current = phase;
	}, [phase]);
	useEffect(() => {
		sectionsLengthRef.current = SECTIONS.length;
		sectionEntranceMsRef.current = SECTION_ENTRANCE_MS;
	}, [SECTIONS.length, SECTION_ENTRANCE_MS]);
	useEffect(() => {
		seenRef.current = seen;
	}, [seen]);

	// Watch viewport width and flip between layouts at PAIR_BREAKPOINT. When
	// the array length shrinks (e.g. mobile → desktop), clamp `active` so it
	// doesn't point past the end of the new array.
	useEffect(() => {
		const onResize = () => {
			const nextIsPair = window.innerWidth > PAIR_BREAKPOINT;
			setIsPair((prev) => (prev === nextIsPair ? prev : nextIsPair));
		};
		window.addEventListener('resize', onResize);
		return () => window.removeEventListener('resize', onResize);
	}, []);

	useEffect(() => {
		if (active >= SECTIONS.length) {
			setActive(SECTIONS.length - 1);
		}
	}, [SECTIONS.length, active]);

	useEffect(() => {
		window.scrollTo(0, 0);
		const lockMs = Math.max(FADE_IN_MS, SECTION_ENTRANCE_MS[0] ?? 0);
		const t = window.setTimeout(() => setPhase('idle'), lockMs);
		return () => clearTimeout(t);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const goTo = useCallback((next: number) => {
		if (next < 0 || next >= sectionsLengthRef.current) return;
		if (next === activeRef.current) return;
		if (phaseRef.current !== 'idle') return;

		const curr = activeRef.current;
		accumulatorRef.current = 0;
		setPartial(0);
		// Mark the section we're leaving as "seen" — its entrance cascade
		// will be short-circuited on a future return.
		setSeen((s) => (s.has(curr) ? s : new Set(s).add(curr)));
		setPhase('out');

		window.setTimeout(() => {
			inner.prepare(next, next < curr);
			setActive(next);
			setPhase('in');
		}, FADE_OUT_MS + BLACK_GAP_MS);

		// Hold 'in' phase until the incoming section's entrance animation
		// finishes — keeps scroll locked while text is still appearing.
		// Already-seen sections snap to their final state instantly, so we
		// only need to hold for the wrapper fade-in.
		const lockMs = seenRef.current.has(next)
			? FADE_IN_MS
			: Math.max(FADE_IN_MS, sectionEntranceMsRef.current[next] ?? 0);
		window.setTimeout(
			() => {
				setPhase('idle');
			},
			FADE_OUT_MS + BLACK_GAP_MS + lockMs,
		);
	}, [inner]);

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
			const atLast = curr >= sectionsLengthRef.current - 1;
			// Past the last section OR already scrolled into the footer area —
			// let the browser handle scroll naturally so the footer is reachable.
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
			const atLast = curr >= sectionsLengthRef.current - 1;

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
			const atLast = curr >= sectionsLengthRef.current - 1;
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
		if (i !== active) return 0;
		if (phase === 'out') return 0;
		if (phase === 'in') return 1;
		return 1 - partial * PARTIAL_FADE_AMOUNT;
	};

	const getDuration = (): number => {
		if (phase === 'out') return FADE_OUT_MS / 1000;
		if (phase === 'in') return FADE_IN_MS / 1000;
		return 0.15;
	};

	return (
		<div className={classes.page}>
			<div className={classes.viewport}>
				{SECTIONS.map((Section, i) => {
					const isActive = i === active;
					const hasBeenSeen = seen.has(i);
					return (
						<motion.div
							key={i}
							ref={inner.sectionRef(i)}
							className={classes.section}
							style={{
								pointerEvents: isActive && phase === 'idle' ? 'auto' : 'none',
							}}
							initial={{ opacity: i === 0 ? 1 : 0 }}
							animate={{ opacity: getOpacity(i) }}
							transition={{ duration: getDuration(), ease: 'linear' }}
						>
							<Section isActive={isActive} hasBeenSeen={hasBeenSeen} />
						</motion.div>
					);
				})}
			</div>
			<div className={classes.footerWrapper}>
				<Footer />
			</div>
			<Navbar frosted instant />
		</div>
	);
}
