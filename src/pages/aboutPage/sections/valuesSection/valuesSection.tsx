import classes from './valuesSection.module.scss';

type Value = {
	title: string;
	lead: string;
	body: string;
};

// Two visual columns. Left col has Innovation/Harmony/Collaboration (matches Figma).
const COLUMNS: Value[][] = [
	[
		{
			title: 'Innovation',
			lead: 'Pushing boundaries with purpose.',
			body: 'We use modern tools and techniques to build solutions that work today and adapt tomorrow.',
		},
		{
			title: 'Harmony',
			lead: 'Design, tech, and strategy in sync.',
			body: 'Every project reflects clear collaboration between disciplines so nothing feels disconnected.',
		},
		{
			title: 'Collaboration',
			lead: 'Built with clients, not just for them.',
			body: 'We treat your vision as ours and work together through every decision.',
		},
	],
	[
		{
			title: 'Integrity',
			lead: 'We speak clearly and deliver honestly.',
			body: 'No inflated promises or surprises. Just clear communication and work that speaks for itself.',
		},
		{
			title: 'Unity',
			lead: 'One team, one mission.',
			body: 'Our designers, developers, and strategists align on your goals and move forward together.',
		},
		{
			title: 'Excellence',
			lead: 'Quality in every line, every pixel.',
			body: 'We hold ourselves to high standards because details matter in digital experiences.',
		},
	],
];

export function ValuesSection() {
	return (
		<section className={classes.section}>
			<div className={classes.inner}>
				<span className={classes.label}>Values</span>
				<div className={classes.content}>
					<h2 className={classes.heading}>The pillars we always stand by:</h2>
					<div className={classes.columns}>
						{COLUMNS.map((col, i) => (
							<div key={i} className={classes.column}>
								{col.map((value) => (
									<div key={value.title} className={classes.card}>
										<h3 className={classes.cardTitle}>{value.title}</h3>
										<div className={classes.cardText}>
											<p className={classes.cardLead}>{value.lead}</p>
											<p className={classes.cardBody}>{value.body}</p>
										</div>
									</div>
								))}
							</div>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}
