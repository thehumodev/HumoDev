import { motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from '@/common';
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
const FADE_OUT_MS = 350;
const BLACK_GAP_MS = 100;
const FADE_IN_MS = 350;
const RESET_MS = 180;
const PARTIAL_FADE_AMOUNT = 0.3;
const SERVICE_GRADIENT_FADE_IN_MS = 1300;

type Phase = 'idle' | 'out' | 'in';

export function ServicesPage() {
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

	useEffect(() => {
		window.scrollTo(0, 0);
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
		setPendingActive(next);
		setPhase('out');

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
	}, []);

	// Wheel / trackpad
	useEffect(() => {
		const handle = (e: WheelEvent) => {
			const curr = activeRef.current;
			const atLast = curr >= SECTIONS.length - 1;
			if ((atLast && e.deltaY > 0) || window.scrollY > 0) return;

			e.preventDefault();
			if (phaseRef.current !== 'idle') return;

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
	}, [goTo]);

	// Keyboard
	useEffect(() => {
		const handle = (e: KeyboardEvent) => {
			if (phaseRef.current !== 'idle') return;
			const curr = activeRef.current;
			const atLast = curr >= SECTIONS.length - 1;
			if (e.key === 'ArrowDown' || e.key === 'PageDown') {
				if (atLast || window.scrollY > 0) return;
				e.preventDefault();
				goTo(curr + 1);
			} else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
				if (window.scrollY > 0) return;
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
			if (phaseRef.current !== 'idle' || touchStartRef.current === null) return;
			const curr = activeRef.current;
			const atLast = curr >= SECTIONS.length - 1;
			const delta = touchStartRef.current - e.touches[0].clientY;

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
					transition={{ duration: blueUnderlay ? 0.35 : 0.6, ease: 'easeOut' }}
				/>
				{SECTIONS.map((_, i) => {
					const isActive = i === active;
					const isGradientExpanded = inCluster(i) && active >= i;
					let content: React.ReactNode;
					if (i === 0) content = <HeroSection isActive={isActive} />;
					else if (i === 1) content = <ApproachSection isActive={isActive} />;
					else if (i === 2)
						content = <LaunchSection isActive={isActive} isGradientExpanded={isGradientExpanded} />;
					else if (i === 3)
						content = <ScaleSection isActive={isActive} isGradientExpanded={isGradientExpanded} />;
					else if (i === 4)
						content = <EvolveSection isActive={isActive} isGradientExpanded={isGradientExpanded} />;
					else content = <ContactSection isActive={isActive} />;

					return (
						<motion.div
							key={i}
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
