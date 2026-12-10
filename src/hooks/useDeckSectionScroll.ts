import { MutableRefObject, useMemo, useRef } from 'react';

// Section-locked "deck" pages (home, services, service detail, team) show one
// 100dvh section at a time. A section whose content is taller than the screen
// — short phones, landscape phones, 720px laptops — scrolls inside itself
// (see the `deck-section-scroll` mixin in src/styles/_deck.scss) instead of
// clipping, and the page's wheel / key / touch handlers ask this hook first:
// input scrolls the active section to its end before the deck moves on.

// After a section scrolls, a wheel stream must pause this long before it may
// move the deck — otherwise trackpad momentum that runs past the end of a
// section's content would carry straight on into the next section.
const INNER_SCROLL_SETTLE_MS = 300;
const ARROW_SCROLL_PX = 100;
const PAGE_SCROLL_RATIO = 0.85;

/** Breathing room the `deck-end-spacer` mixin adds — keep in step with
 * `$deck-end-space` in src/styles/_deck.scss. */
export const DECK_END_SPACE = 24;

// Overflow up to this many pixels is sub-pixel rounding or a descender, not
// content worth a scroll gesture.
const MIN_OVERFLOW_PX = 4;

/**
 * Can `el` scroll further in `dir` (1 = down, -1 = up)? `endSpace` is the
 * breathing room the page's `deck-end-spacer` adds below the content: it
 * creates a small scroll range on its own when content fits with less than
 * that to spare, so it only counts once the content itself overflows.
 */
const hasRoom = (el: HTMLElement | null | undefined, dir: 1 | -1, endSpace: number): el is HTMLElement => {
	if (!el) return false;
	if (el.scrollHeight - el.clientHeight - endSpace <= MIN_OVERFLOW_PX) return false;
	return dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 2 : el.scrollTop > 2;
};

/** WheelEvent delta in pixels, whatever its deltaMode. */
const wheelPx = (e: WheelEvent, el: HTMLElement): number =>
	e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * el.clientHeight : e.deltaY;

/**
 * How a touch gesture is being handled. Decided on its first movement:
 * - 'inner': scrolls the active section; must not move the deck.
 * - 'deck':  moves between sections (the page's existing behaviour).
 * - 'pinch': two or more fingers — left to the browser for pinch-zoom.
 */
export type DeckTouchKind = 'inner' | 'deck' | 'pinch';

/**
 * @param activeRef index of the active section
 * @param endSpace px the page's `deck-end-spacer` adds (0 if it uses none)
 */
export function useDeckSectionScroll(activeRef: MutableRefObject<number>, endSpace = 0) {
	const elsRef = useRef<(HTMLElement | null)[]>([]);
	const refCallbacks = useRef(new Map<number, (el: HTMLElement | null) => void>());
	const lastInnerWheelAt = useRef(0);
	const gesture = useRef<DeckTouchKind | null>(null);
	// An 'inner' gesture that started outside the section (e.g. on the fixed
	// navbar) would scroll the document natively, so it is scrolled by hand.
	const manual = useRef<{ el: HTMLElement; startTop: number } | null>(null);

	return useMemo(() => {
		const activeEl = () => elsRef.current[activeRef.current] ?? null;

		return {
			/**
			 * True for input aimed at an overlay marked `data-deck-ignore` (the
			 * open mobile menu): the deck must neither move behind it nor
			 * swallow the scroll the overlay needs. Handlers bail out first.
			 */
			ignores(e: Event): boolean {
				const t = e.target;
				return t instanceof Element && t.closest('[data-deck-ignore]') !== null;
			},

			/** Ref for section `i`'s scroll container. Stable per index. */
			sectionRef(i: number) {
				let cb = refCallbacks.current.get(i);
				if (!cb) {
					cb = (el: HTMLElement | null) => {
						elsRef.current[i] = el;
					};
					refCallbacks.current.set(i, cb);
				}
				return cb;
			},

			/**
			 * Position section `i` before it becomes active: at its end when
			 * arriving from below, so scrolling back up retraces it in order.
			 */
			prepare(i: number, atEnd: boolean) {
				const el = elsRef.current[i];
				if (el) el.scrollTop = atEnd ? el.scrollHeight : 0;
			},

			/** Scroll every section back to its top (page reset / jump). */
			resetAll() {
				elsRef.current.forEach((el) => {
					if (el) el.scrollTop = 0;
				});
			},

			/**
			 * Wheel: scroll the active section if it has room. Returns true when
			 * the event was consumed — the caller must not move the deck. Done by
			 * hand rather than by letting the event through, so a wheel over the
			 * fixed navbar can't scroll the document down into the footer.
			 */
			wheel(e: WheelEvent): boolean {
				if (window.scrollY !== 0 || e.deltaY === 0) return false;
				const el = activeEl();
				if (hasRoom(el, e.deltaY > 0 ? 1 : -1, endSpace)) {
					e.preventDefault();
					el.scrollTop += wheelPx(e, el);
					lastInnerWheelAt.current = performance.now();
					return true;
				}
				// Content just ran out under a continuous stream (trackpad
				// momentum): hold the deck until the stream pauses.
				if (performance.now() - lastInnerWheelAt.current < INNER_SCROLL_SETTLE_MS) {
					e.preventDefault();
					lastInnerWheelAt.current = performance.now();
					return true;
				}
				return false;
			},

			/** Arrow / Page keys. Returns true when consumed (see `wheel`). */
			key(e: KeyboardEvent, dir: 1 | -1): boolean {
				if (window.scrollY !== 0) return false;
				const el = activeEl();
				if (!hasRoom(el, dir, endSpace)) return false;
				e.preventDefault();
				const isPage = e.key === 'PageDown' || e.key === 'PageUp';
				const step = isPage ? el.clientHeight * PAGE_SCROLL_RATIO : ARROW_SCROLL_PX;
				el.scrollBy({ top: dir * step, behavior: 'smooth' });
				return true;
			},

			touchStart(e: TouchEvent) {
				gesture.current = e.touches.length > 1 ? 'pinch' : null;
				manual.current = null;
			},

			/**
			 * Classify on the first movement — a preventDefault on that first
			 * touchmove would cancel native scrolling for the whole gesture, so
			 * the decision can't wait. `delta` is start Y minus current Y
			 * (positive = finger moving up = content moving down).
			 * Returns null until the finger has actually moved.
			 */
			touchMove(e: TouchEvent, delta: number): DeckTouchKind | null {
				if (e.touches.length > 1) gesture.current = 'pinch';
				if (gesture.current === null) {
					if (delta === 0) return null;
					const el = activeEl();
					if (window.scrollY === 0 && hasRoom(el, delta > 0 ? 1 : -1, endSpace)) {
						gesture.current = 'inner';
						const target = e.target instanceof Node ? e.target : null;
						if (!target || !el.contains(target)) manual.current = { el, startTop: el.scrollTop };
					} else {
						gesture.current = 'deck';
					}
				}
				if (gesture.current === 'inner' && manual.current) {
					e.preventDefault();
					manual.current.el.scrollTop = manual.current.startTop + delta;
				}
				// 'inner' on the section itself: the browser scrolls it natively,
				// momentum included.
				return gesture.current;
			},

			/** Ends the gesture and returns how it was handled. */
			touchEnd(): DeckTouchKind | null {
				const kind = gesture.current;
				gesture.current = null;
				manual.current = null;
				return kind;
			},
		};
	}, [activeRef, endSpace]);
}
