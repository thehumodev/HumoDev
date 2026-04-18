import classes from './philosophySection.module.scss';

export function PhilosophySection() {
	return (
		<section className={classes.section}>
			<div className={classes.inner}>
				<span className={classes.label}>Philosophy</span>
				<div className={classes.row}>
					<h2 className={classes.heading}>Harmony in Unified Modern Operations</h2>
					<p className={classes.body}>
						Harmony in Unified Modern Operations is how we work. Design, technology, and strategy
						move together, not in separate tracks. We build solutions where every part fits naturally
						because we plan it that way from the start.
					</p>
				</div>
			</div>
		</section>
	);
}
