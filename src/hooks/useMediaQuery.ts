import { useEffect, useState } from 'react';

// Mirrors `$breakpoint-phone-lg` in src/styles/variables.scss — the width at
// or below which layouts switch to their single-column phone form. SCSS
// variables can't be imported into TS, so if that breakpoint moves this has
// to move with it.
export const PHONE_BREAKPOINT = 600;
export const PHONE_QUERY = `(max-width: ${PHONE_BREAKPOINT}px)`;

/**
 * Live `matchMedia` result. Fires exactly on the breakpoint crossing
 * (including orientation changes), so JS layout switches can't drift out of
 * step with the stylesheet the way an `innerWidth` resize handler can.
 */
export function useMediaQuery(query: string): boolean {
	const [matches, setMatches] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false));

	useEffect(() => {
		const mq = window.matchMedia(query);
		const onChange = () => setMatches(mq.matches);
		onChange();
		mq.addEventListener('change', onChange);
		return () => mq.removeEventListener('change', onChange);
	}, [query]);

	return matches;
}
