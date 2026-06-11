import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Button, Typography } from '@/components';
import { useOpenContact } from '@/hooks';
import classes from './navbar.module.scss';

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

	// Close menu on viewport upsize past the breakpoint — otherwise the
	// overlay stays mounted invisibly and traps body scroll.
	useEffect(() => {
		const onResize = () => {
			if (window.innerWidth > 1046) setMenuOpen(false);
		};
		window.addEventListener('resize', onResize);
		return () => window.removeEventListener('resize', onResize);
	}, []);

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
					<div key={drawerInstance} className={classes.drawerLayer}>
						<div
							className={`${classes.scrim} ${menuOpen ? classes.scrimOpen : ''}`}
							onClick={() => setMenuOpen(false)}
							aria-hidden
						/>
						<div
							className={`${classes.mobileMenu} ${menuOpen ? classes.mobileMenuOpen : ''}`}
							aria-hidden={!menuOpen}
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
