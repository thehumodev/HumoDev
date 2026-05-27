import type { MouseEvent } from 'react';
import { useOpenContact } from '@/hooks';
import classes from './footer.module.scss';

type LinkItem = {
	label: string;
	href: string;
	onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
};
type Column = { title: string; links: LinkItem[] };

const LEGAL_LINKS: LinkItem[] = [
	{ label: 'Privacy Policy', href: '#' },
	{ label: 'Terms of Services', href: '#' },
];

const COLUMNS: Column[] = [
	{
		title: 'Company',
		links: [
			{ label: 'About', href: '#' },
			{ label: 'Team', href: '#' },
			{ label: 'Careers', href: '#' },
			{ label: 'Brands', href: '#' },
			{ label: 'HPP', href: '#' },
		],
	},
	{
		title: 'Services',
		links: [
			{ label: 'Product Development', href: '#' },
			{ label: 'Product Design', href: '#' },
			{ label: 'Branding & Strategy', href: '#' },
			{ label: 'MaaS', href: '#' },
		],
	},
	{
		title: 'Resources',
		links: [
			{ label: 'Case Studies', href: '#' },
			{ label: 'Process', href: '#' },
			{ label: 'Blog', href: '#' },
			{ label: 'Brand Guidelines', href: '#' },
		],
	},
	{
		title: 'Community',
		links: [
			{ label: 'FounderAccords', href: '#' },
			{ label: 'Contact', href: '#' },
			{ label: 'LinkedIn', href: '#' },
			{ label: 'Twitter/X', href: '#' },
			{ label: 'Instagram', href: '#' },
			{ label: 'GitHub', href: '#' },
		],
	},
];

export function Footer() {
	const openContact = useOpenContact();

	const columns: Column[] = COLUMNS.map((col) =>
		col.title === 'Community'
			? {
					...col,
					links: col.links.map((link) =>
						link.label === 'Contact'
							? {
									...link,
									href: '/contact',
									onClick: (e) => {
										e.preventDefault();
										openContact();
									},
								}
							: link,
					),
				}
			: col,
	);

	return (
		<footer className={classes.footer}>
			<div className={classes.row}>
				<div className={classes.brandColumn}>
					<span className={classes.title}>© Copyright 2026 HUMO</span>
					<ul className={classes.linkList}>
						{LEGAL_LINKS.map((link) => (
							<li key={link.label}>
								<a href={link.href} onClick={link.onClick} className={classes.link}>
									{link.label}
								</a>
							</li>
						))}
					</ul>
				</div>
				<div className={classes.navColumns}>
					{columns.map((col) => (
						<div key={col.title} className={classes.column}>
							<span className={classes.title}>{col.title}</span>
							<ul className={classes.linkList}>
								{col.links.map((link) => (
									<li key={link.label}>
										<a href={link.href} onClick={link.onClick} className={classes.link}>
											{link.label}
										</a>
									</li>
								))}
							</ul>
						</div>
					))}
				</div>
			</div>
		</footer>
	);
}
