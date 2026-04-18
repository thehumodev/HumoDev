import { Button } from '@/components';
import classes from './foundationSection.module.scss';

export function FoundationSection() {
	return (
		<section className={classes.section}>
			<div className={classes.inner}>
				<span className={classes.label}>Foundation</span>
				<div className={classes.content}>
					<h2 className={classes.heading}>
						The gap between affordable and great was too wide to ignore.
					</h2>
					<div className={classes.columns}>
						<div className={classes.column}>
							<p className={classes.body}>
								The market forces an impossible choice on founders. Affordable services deliver
								digital products that look outdated and break under basic use. Agencies that build
								quality products charge rates that empty your runway before you can prove your
								business.
							</p>
							<p className={classes.body}>
								Settling for cheap services kills the momentum you need to survive. While you're
								stuck waiting for broken features to get fixed, your competitors are iterating. While
								your product struggles to convert users, your runway shortens. The initial "savings"
								compound into your biggest liability, rebuilding broken functionality, fixing
								security gaps, and repairing damaged credibility with investors.
							</p>
							<p className={classes.body}>
								<strong className={classes.emphasis}>75% of users</strong> judge your credibility
								based on design alone. Rebuilding often costs{' '}
								<strong className={classes.emphasis}>150% of the original build.</strong>
							</p>
						</div>
						<div className={classes.column}>
							<p className={classes.body}>
								When <strong className={classes.emphasis}>62% of web traffic</strong> comes from
								mobile devices, a product that fails on mobile means you're invisible to most of your
								audience. The most damaging cost is invisible: the erosion of founder confidence and
								team momentum. When your digital foundation can't support your vision, it's not just
								money you lose. It's belief in what you're building.
							</p>
							<p className={classes.body}>
								You shouldn't have to drain your runway for work that actually functions and looks
								professional. HUMO exists because founders deserve a partner who delivers both
								without compromise.
							</p>
							<Button as="link" size="md" variant="ghost" href="#">
								See how we build
							</Button>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
