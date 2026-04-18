import classes from './missionVisionSection.module.scss';

type Block = { label: string; heading: string; body: string };

const BLOCKS: Block[] = [
	{
		label: 'Mission',
		heading: 'Our mission is to deliver quality digital solutions, tailored to align perfectly with your vision.',
		body: 'We work with founders who need premium digital experiences without the premium price tag. Every project starts with understanding your goals, then we craft solutions that scale with your business.',
	},
	{
		label: 'Vision',
		heading: 'To be the trusted partner in shaping digital success for businesses of all sizes.',
		body: 'We are building HUMO to be the go-to partner for founders who value craft, clarity, and momentum. As we grow, we stay focused on delivering quality work that helps businesses scale.',
	},
];

export function MissionVisionSection() {
	return (
		<section className={classes.section}>
			<div className={classes.inner}>
				{BLOCKS.map((block) => (
					<div key={block.label} className={classes.column}>
						<span className={classes.label}>{block.label}</span>
						<div className={classes.textGroup}>
							<h2 className={classes.heading}>{block.heading}</h2>
							<p className={classes.body}>{block.body}</p>
						</div>
					</div>
				))}
			</div>
		</section>
	);
}
