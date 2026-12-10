import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Button, Typography } from '@/components';
import { useOpenContact } from '@/hooks';
import classes from './navbar.module.scss';

// The width at or below which the navbar collapses to a hamburger. This
// mirrors `$breakpoint-mobile-nav` in src/styles/variables.scss, which the
// stylesheet's collapse query uses — SCSS variables can't be imported into
// TS, so the value is named once here and the media query string is derived
// from it rather than the number being spelled out at each use site. If the
// SCSS breakpoint moves, this has to move with it or the drawer and the JS
// that dismisses it stop agreeing about when the drawer exists.
const MOBILE_NAV_BREAKPOINT = 1046;
const MOBILE_NAV_QUERY = `(max-width: ${MOBILE_NAV_BREAKPOINT}px)`;

interface NavbarProps {
	frosted?: boolean;
	onService?: boolean;
	/** rgba string computed from the active section's gradient (derived, not hardcoded). */
	buttonTint?: string;
	/** Skip the 3.5s drop-in animation. Use when arriving at a page directly (not via the intro). */
	instant?: boolean;
}

const ExternalArrow = () => (
	<svg
		width="10"
		height="10"
		viewBox="0 0 10 10"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		style={{ marginLeft: 2, verticalAlign: 'middle', transform: 'translateY(-2px)' }}
	>
		<path
			d="M2 8L8 2M8 2H3.5M8 2V6.5"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

const HamburgerIcon = ({ open }: { open: boolean }) => (
	<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
		{open ? (
			<>
				<path d="M6 6L18 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
				<path d="M18 6L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
			</>
		) : (
			<>
				<path d="M3 7H21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
				<path d="M3 12H21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
				<path d="M3 17H21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
			</>
		)}
	</svg>
);

export function Navbar({ frosted = false, onService = false, buttonTint, instant = false }: NavbarProps) {
	const navigate = useNavigate();
	const openContact = useOpenContact();
	const [menuOpen, setMenuOpen] = useState(false);
	// Lags `menuOpen` by the drawer's close-transition duration (300ms) when
	// closing — flips to true instantly on open. Used for everything that
	// should stay in the "menu open" visual state until the drawer has fully
	// slid off-screen: the navbar's logo/links/button stay hidden, the
	// container stays flex-end, and the toggle icon stays as X. Without
	// this, the navbar repopulates on click while the drawer is still
	// visible, producing the flash the user reported.
	const [menuVisuallyOpen, setMenuVisuallyOpen] = useState(false);
	const DRAWER_TRANSITION_MS = 150;

	// Bumped after every close-transition completes. Used as a React `key`
	// on the drawer so the next open mounts a fresh DOM element with a
	// fresh GPU compositing layer. Without this, Chrome reuses the same
	// layer across opens and `backdrop-filter` stops sampling per-frame
	// once the layer's neighborhood has been "stable" for a moment — the
	// blur silently disappears during the clip-path animation on the 2nd+
	// open. Remounting forces Chrome to treat each open as a brand new
	// element it has never composited before.
	const [drawerInstance, setDrawerInstance] = useState(0);

	const toggleRef = useRef<HTMLButtonElement>(null);
	const drawerRef = useRef<HTMLDivElement>(null);
	// Tracks whether focus was deliberately parked inside the drawer, so the
	// close path knows whether it owes the toggle its focus back. It can't be
	// derived from `document.activeElement` at close time: marking the drawer
	// inert blurs whatever was focused inside it during the same commit, well
	// before any effect gets to look.
	const focusParkedInDrawer = useRef(false);

	useEffect(() => {
		if (menuOpen) {
			setMenuVisuallyOpen(true);
			return;
		}
		const t = setTimeout(() => {
			setMenuVisuallyOpen(false);
			setDrawerInstance((n) => n + 1);
		}, DRAWER_TRANSITION_MS);
		return () => clearTimeout(t);
	}, [menuOpen]);

	// Lock body scroll while the mobile menu is open so background content
	// doesn't slide under the overlay when the user swipes / scrolls.
	useEffect(() => {
		if (!menuOpen) return;
		const prev = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = prev;
		};
	}, [menuOpen]);

	// Hand focus to the drawer when it opens and back to the toggle when it
	// closes, so a keyboard user is never left focused on a control that has
	// just slid off-screen.
	//
	// Focus lands on the panel itself (`tabIndex={-1}`, ring suppressed in the
	// stylesheet) rather than on ABOUT: focusing the first link paints a focus
	// ring on it for mouse and touch users too, which is a visible change to
	// the drawer nobody asked for. From the panel, one Tab reaches ABOUT with
	// its ring intact and Shift+Tab reaches the toggle, so nothing is lost.
	//
	// `preventScroll` because the panel is mid clip-path reveal here and the
	// browser would otherwise try to scroll the still-clipped region into
	// view. The initial mount is skipped for free: `menuOpen` starts false
	// with the flag unset, so nothing fires until the drawer has been opened.
	useEffect(() => {
		if (menuOpen) {
			drawerRef.current?.focus({ preventScroll: true });
			focusParkedInDrawer.current = true;
			return;
		}
		if (focusParkedInDrawer.current) {
			focusParkedInDrawer.current = false;
			toggleRef.current?.focus({ preventScroll: true });
		}
	}, [menuOpen]);

	// Close the menu the moment the navbar stops being collapsed. Above the
	// breakpoint the drawer and its toggle are both `display: none`, so a
	// `menuOpen` left true up there keeps the body scroll lock and the scrim's
	// `pointer-events: auto` alive with nothing on screen to dismiss them —
	// the page can't scroll and the first click anywhere is eaten by an
	// invisible full-viewport layer.
	//
	// Driven by `matchMedia` against the same breakpoint the stylesheet uses,
	// rather than a `resize` handler reading `innerWidth`: it fires exactly on
	// the crossing (including orientation changes) instead of on every
	// intermediate pixel, and it can't drift out of step with the CSS.
	useEffect(() => {
		const mq = window.matchMedia(MOBILE_NAV_QUERY);
		const onChange = () => {
			if (!mq.matches) setMenuOpen(false);
		};
		mq.addEventListener('change', onChange);
		return () => mq.removeEventListener('change', onChange);
	}, []);

	// `aria-hidden` on the closed drawer was only half the story: it hid the
	// five links from assistive tech while `clip-path` and `pointer-events`
	// left them fully tabbable, so focus walked off-screen through invisible
	// buttons that navigate on Enter — the axe `aria-hidden-focus` rule, and a
	// WCAG 4.1.2 failure. `inert` is what actually takes the subtree out of
	// the tab order. React 18's DOM typings predate it (it only became a real
	// boolean prop in React 19), so it goes on as the plain string attribute
	// the HTML spec defines; a boolean here would trip React 18's non-boolean
	// attribute warning.
	const drawerInert = (menuOpen ? {} : { inert: '' }) as Record<string, string>;

	const go = (path: string) => {
		setMenuOpen(false);
		navigate(path);
	};

	return (
		<>
		<div
			className={`${classes.wrapper} ${frosted ? classes.frosted : ''} ${onService ? classes.onService : ''} ${instant ? classes.instant : ''} ${menuVisuallyOpen ? classes.menuOpen : ''}`}
			style={buttonTint ? ({ '--button-tint': buttonTint } as React.CSSProperties) : undefined}
		>
			<div className={classes.container}>
				<img
					src="/assets/icons/HumoLogo.svg"
					alt="Humo Logo"
					className={classes.logo}
					onClick={() => go('/')}
					style={{
						width: 80,
						height: 20,
						marginTop: 0,
						cursor: 'pointer',
					}}
				/>
				<div className={classes.linkContainer}>
					<Typography size="md" type="mono" variant="medium" onClick={() => navigate('/about')}>
						ABOUT
					</Typography>
					<Typography
						size="md"
						type="mono"
						variant="medium"
						onClick={() => navigate('/#projects')}
					>
						PROJECTS
					</Typography>
					<Typography size="md" type="mono" variant="medium" onClick={() => navigate('/services')}>
						SERVICES
					</Typography>
					<Typography size="md" type="mono" variant="medium">
						PROCESS<ExternalArrow />
					</Typography>
					<Typography size="md" type="mono" variant="medium" onClick={() => navigate('/team')}>
						TEAM
					</Typography>
				</div>
				<div className={classes.rightCluster}>
					<Button size="md" className={classes.button} variant="pop-up" onClick={openContact}>
						Let's Talk
					</Button>
					<button
						ref={toggleRef}
						type="button"
						className={classes.menuToggle}
						aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
						aria-expanded={menuOpen}
						onClick={() => setMenuOpen((v) => !v)}
					>
						<HamburgerIcon open={menuVisuallyOpen} />
					</button>
				</div>
			</div>
		</div>
			{typeof document !== 'undefined' &&
				createPortal(
					// data-deck-ignore: section-locked pages leave input over the
					// open menu alone (useDeckSectionScroll.ignores).
					<div key={drawerInstance} className={classes.drawerLayer} data-deck-ignore="">
						<div
							className={`${classes.scrim} ${menuOpen ? classes.scrimOpen : ''}`}
							onClick={() => setMenuOpen(false)}
							aria-hidden
						/>
						<div
							ref={drawerRef}
							className={`${classes.mobileMenu} ${menuOpen ? classes.mobileMenuOpen : ''}`}
							aria-hidden={!menuOpen}
							// Programmatic focus target on open only — negative index keeps
							// the panel itself out of the tab sequence.
							tabIndex={-1}
							{...drawerInert}
						>
							<img
								src="/assets/icons/HumoLogo.svg"
								alt="Humo Logo"
								className={classes.drawerLogo}
								aria-hidden
							/>
							<div className={classes.menuItems}>
								<button
									type="button"
									className={classes.mobileLink}
									onClick={() => go('/about')}
								>
									ABOUT
								</button>
								<button
									type="button"
									className={classes.mobileLink}
									onClick={() => go('/#projects')}
								>
									PROJECTS
								</button>
								<button
									type="button"
									className={classes.mobileLink}
									onClick={() => go('/services')}
								>
									SERVICES
								</button>
								<button type="button" className={classes.mobileLink}>
									PROCESS<ExternalArrow />
								</button>
								<button
									type="button"
									className={classes.mobileLink}
									onClick={() => go('/team')}
								>
									TEAM
								</button>
							</div>
						</div>
					</div>,
					document.body,
				)}
		</>
	);
}
