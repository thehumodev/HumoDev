import { Navbar } from '@/common';
import { motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import classes from './homepage.module.scss';
import { AboutBodySection, AboutSection, HeroSection, ServicesSection } from './sections';

const SECTIONS = [HeroSection, AboutSection, AboutBodySection, ServicesSection];

const WHEEL_THRESHOLD = 200; // ~2 wheel notches (Windows wheel ~100px/notch)
const TOUCH_THRESHOLD = 100;
const FADE_OUT_MS = 350;
const BLACK_GAP_MS = 100;
const FADE_IN_MS = 350;
const RESET_MS = 180;
const PARTIAL_FADE_AMOUNT = 0.3; // active section dims to 0.7 at full accumulation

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

		accumulatorRef.current = 0;
		setPartial(0);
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
		<div className={classes.viewport}>
			<Navbar frosted={active > 0} />
			{SECTIONS.map((Section, i) => {
				const isActive = i === active;
				let content: React.ReactNode;
				if (i === 1) content = <AboutSection isActive={isActive} />;
				else if (i === 2) content = <AboutBodySection isActive={isActive} />;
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
						transition={{ duration: getDuration(), ease: 'linear' }}
					>
						<div className={classes.sectionInner}>{content}</div>
					</motion.div>
				);
			})}
		</div>
	);
}
