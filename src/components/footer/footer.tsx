import type { MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOpenContact } from '@/hooks';
import type { HomeSectionKey } from '@/pages/homepage/homepage';
import type { SectionType } from '@/pages/servicePage/servicePage';
import classes from './footer.module.scss';

// Footer links come in three shapes:
//  - internal: `to` route, plus an optional `section` key carried in the URL
//    hash — the target page reads it and opens directly on that section.
//    Hash (not router state) so it survives new-tab opens and direct loads.
//  - external: `href`, opened in a new tab
//  - placeholder: neither — no destination exists yet, rendered inert
type LinkItem = {
	label: string;
	to?: string;
	section?: SectionType | HomeSectionKey;
	href?: string;
};
type Column = { title: string; links: LinkItem[] };

const COMPANY_LINKEDIN = 'https://www.linkedin.com/company/humo-dev/';

const LEGAL_LINKS: LinkItem[] = [{ label: 'Privacy Policy' }, { label: 'Terms of Services' }];

const COLUMNS: Column[] = [
	{
		title: 'Company',
		links: [
			{ label: 'About', to: '/about' },
			{ label: 'Team', to: '/team' },
			{ label: 'Careers', href: COMPANY_LINKEDIN },
			{ label: 'Brands' },
			{ label: 'HPP', to: '/services/launch', section: 'engagementModels' },
		],
	},
	{
		title: 'Services',
		links: [
			{ label: 'Product Development', to: '/services/scale', section: 'featureTitle' },
			{ label: 'Product Design', to: '/services' },
			{ label: 'Branding & Strategy', to: '/services/scale', section: 'feature2Title' },
			{ label: 'MaaS', to: '/services/launch', section: 'featureTitle' },
		],
	},
	{
		title: 'Resources',
		links: [
			{ label: 'Case Studies', to: '/work' },
			{ label: 'Process' },
			{ label: 'Blog' },
			{ label: 'Brand Guidelines' },
		],
	},
	{
		title: 'Community',
		links: [
			{ label: 'FounderAccords', to: '/founderaccords' },
			{ label: 'Contact', to: '/contact' },
			{ label: 'LinkedIn', href: COMPANY_LINKEDIN },
			{ label: 'Twitter/X', href: 'https://x.com/humodev_' },
			{ label: 'Instagram', href: 'https://www.instagram.com/humo.dev/' },
			{ label: 'GitHub', href: 'https://github.com/thehumodev' },
		],
	},
];

export function Footer() {
	const navigate = useNavigate();
	const openContact = useOpenContact();

	const renderLink = (link: LinkItem) => {
		if (link.to) {
			const { to, section } = link;
			const href = section ? `${to}#${section}` : to;
			const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
				// Keep the real href so open-in-new-tab works, but route plain
				// left-clicks through the SPA (no full reload).
				if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
				e.preventDefault();
				if (to === '/contact') {
					// All contact CTAs go through useOpenContact (see the hook).
					openContact();
					return;
				}
				navigate(href);
			};
			return (
				<a href={href} onClick={onClick} className={classes.link}>
					{link.label}
				</a>
			);
		}
		if (link.href) {
			return (
				<a href={link.href} target="_blank" rel="noopener noreferrer" className={classes.link}>
					{link.label}
				</a>
			);
		}
		// No destination yet — a span keeps the layout but carries no link
		// semantics, hover affordance, or focusability.
		return <span className={classes.linkPlaceholder}>{link.label}</span>;
	};

	return (
		<footer className={classes.footer}>
			<div className={classes.row}>
				<div className={classes.brandColumn}>
					<span className={classes.title}>© Copyright 2026 HUMO</span>
					<ul className={classes.linkList}>
						{LEGAL_LINKS.map((link) => (
							<li key={link.label}>{renderLink(link)}</li>
						))}
					</ul>
				</div>
				<div className={classes.navColumns}>
					{COLUMNS.map((col) => (
						<div key={col.title} className={classes.column}>
							<span className={classes.title}>{col.title}</span>
							<ul className={classes.linkList}>
								{col.links.map((link) => (
									<li key={link.label}>{renderLink(link)}</li>
								))}
							</ul>
						</div>
					))}
				</div>
			</div>
		</footer>
	);
}
