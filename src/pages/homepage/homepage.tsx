import { Navbar } from '@/common';
import { motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import classes from './homepage.module.scss';
import {
	AboutBodySection,
	AboutSection,
	ApproachSection,
	EVOLVE_GRADIENT,
	EvolveSection,
	HeroSection,
	LAUNCH_GRADIENT,
	LaunchSection,
	PROJECT_GRADIENT,
	ProjectSection,
	SCALE_GRADIENT,
	ScaleSection,
	TeamHeroSection,
} from './sections';
import { getNavbarTintFromGradient } from '@/utils';

const SECTIONS = [
	HeroSection,
	AboutSection,
	AboutBodySection,
	ProjectSection,
	LaunchSection,
	ScaleSection,
	EvolveSection,
	ApproachSection,
	TeamHeroSection,
];
const SECTION_GRADIENTS: Record<number, string> = {
	3: PROJECT_GRADIENT,
	4: LAUNCH_GRADIENT,
	5: SCALE_GRADIENT,
	6: EVOLVE_GRADIENT,
};

const WHEEL_THRESHOLD = 200; // ~2 wheel notches (Windows wheel ~100px/notch)
const TOUCH_THRESHOLD = 100;
const FADE_OUT_MS = 350;
const BLACK_GAP_MS = 100;
const FADE_IN_MS = 350;
const RESET_MS = 180;
const PARTIAL_FADE_AMOUNT = 0.3; // active section dims to 0.7 at full accumulation
// ServiceItemSection's internal gradient: 300ms delay + 1000ms duration after its 'in' phase begins.
const SERVICE_GRADIENT_FADE_IN_MS = 1300;

type Phase = 'idle' | 'out' | 'in';

export function HomePage() {
	const [active, setActive] = useState(0);
	const [partial, setPartial] = useState(0);
	const [phase, setPhase] = useState<Phase>('idle');

	const accumulatorRef = useRef(0);
	const resetTimeoutRef = useRef<number | null>(null);
	const touchStartRef = useRef<number | null>(null);
	const activeRef = useRef(active);
	const phaseRef = useRef(phase);
	const prevActiveRef = useRef(active);
	const [pendingActive, setPendingActive] = useState(active);
	const [blueUnderlay, setBlueUnderlay] = useState(false);

	useEffect(() => {
		activeRef.current = active;
	}, [active]);
	useEffect(() => {
		phaseRef.current = phase;
	}, [phase]);

	// Disable body scroll while homepage is mounted
	useEffect(() => {
		const prev = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = prev;
		};
	}, []);

	const goTo = useCallback((next: number) => {
		if (next < 0 || next >= SECTIONS.length) return;
		if (next === activeRef.current) return;
		if (phaseRef.current !== 'idle') return;

		const curr = activeRef.current;
		const isBlueTransition = (curr === 3 && next === 4) || (curr === 4 && next === 3);

		accumulatorRef.current = 0;
		setPartial(0);
		prevActiveRef.current = curr;
		setPendingActive(next);
		setPhase('out');
		if (isBlueTransition) setBlueUnderlay(true);

		window.setTimeout(() => {
			setActive(next);
			setPhase('in');
		}, FADE_OUT_MS + BLACK_GAP_MS);

		window.setTimeout(
			() => {
				setPhase('idle');
			},
			FADE_OUT_MS + BLACK_GAP_MS + FADE_IN_MS,
		);

		if (isBlueTransition) {
			// Hold underlay until launch's internal gradient is fully visible; otherwise black
			// shows through while launch fades in its own gradient.
			window.setTimeout(
				() => setBlueUnderlay(false),
				FADE_OUT_MS + BLACK_GAP_MS + SERVICE_GRADIENT_FADE_IN_MS,
			);
		}
	}, []);

	// Wheel / trackpad
	useEffect(() => {
		const handle = (e: WheelEvent) => {
			e.preventDefault();
			if (phaseRef.current !== 'idle') return;

			accumulatorRef.current += e.deltaY;
			const curr = activeRef.current;

			// Hard stops at boundaries
			if (accumulatorRef.current > 0 && curr >= SECTIONS.length - 1) {
				accumulatorRef.current = 0;
				setPartial(0);
				return;
			}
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
	}, [goTo]);

	// Keyboard
	useEffect(() => {
		const handle = (e: KeyboardEvent) => {
			if (phaseRef.current !== 'idle') return;
			const curr = activeRef.current;
			if (e.key === 'ArrowDown' || e.key === 'PageDown') {
				e.preventDefault();
				goTo(curr + 1);
			} else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
				e.preventDefault();
				goTo(curr - 1);
			}
		};
		window.addEventListener('keydown', handle);
		return () => window.removeEventListener('keydown', handle);
	}, [goTo]);

	// Touch
	useEffect(() => {
		const onStart = (e: TouchEvent) => {
			touchStartRef.current = e.touches[0].clientY;
			accumulatorRef.current = 0;
		};
		const onMove = (e: TouchEvent) => {
			e.preventDefault();
			if (phaseRef.current !== 'idle' || touchStartRef.current === null) return;
			const curr = activeRef.current;
			const delta = touchStartRef.current - e.touches[0].clientY;
			accumulatorRef.current = delta;

			if ((delta > 0 && curr >= SECTIONS.length - 1) || (delta < 0 && curr <= 0)) {
				setPartial(0);
				return;
			}
			const progress = Math.min(Math.abs(delta) / TOUCH_THRESHOLD, 1);
			setPartial(progress);
		};
		const onEnd = () => {
			if (phaseRef.current !== 'idle' || touchStartRef.current === null) {
				touchStartRef.current = null;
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
	}, [goTo]);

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
		<div className={classes.viewport}>
			{blueUnderlay && (
				<div className={classes.transitionUnderlay} style={{ background: LAUNCH_GRADIENT }} />
			)}
			{SECTIONS.map((Section, i) => {
				const isActive = i === active;
				const isGradientExpanded = inCluster(i) && active >= i;
				let content: React.ReactNode;
				if (i === 1) content = <AboutSection isActive={isActive} />;
				else if (i === 2) content = <AboutBodySection isActive={isActive} />;
				else if (i === 3) content = <ProjectSection isActive={isActive} />;
				else if (i === 4) content = <LaunchSection isActive={isActive} isGradientExpanded={isGradientExpanded} />;
				else if (i === 5) content = <ScaleSection isActive={isActive} isGradientExpanded={isGradientExpanded} />;
				else if (i === 6) content = <EvolveSection isActive={isActive} isGradientExpanded={isGradientExpanded} />;
				else if (i === 7) content = <ApproachSection isActive={isActive} />;
				else if (i === 8) content = <TeamHeroSection isActive={isActive} />;
				else content = <Section />;
				return (
					<motion.div
						key={i}
						className={`${classes.section} ${i !== 0 ? classes.centered : ''}`}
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
			<Navbar
				frosted={active > 0}
				onService={inCluster(active) || active === 3}
				buttonTint={SECTION_GRADIENTS[active] ? getNavbarTintFromGradient(SECTION_GRADIENTS[active]) : undefined}
			/>
		</div>
	);
}
