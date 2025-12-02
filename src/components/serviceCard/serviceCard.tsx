import { Button } from '../button';
import { Typography } from '../typography';
import classes from './serviceCard.module.scss';
import clsx from 'clsx';

interface Props {
	title: string;
	titleDescription?: string;
	description: string;
	hasFeaturedBadge?: boolean;
	variant?: 'default' | 'blurred';
	link?: string;
}

export const ServiceCard: React.FC<Props> = ({
	title,
	titleDescription,
	description,
	hasFeaturedBadge,
	variant = 'default',
	link,
}: Props) => (
	<section
		className={clsx(classes.card, {
			[classes.featured]: hasFeaturedBadge,
			[classes.blurred]: variant === 'blurred',
		})}
	>
		{hasFeaturedBadge && (
			<div className={classes.featuredBadge}>
				<img
					src="../../../public/assets/icons/featuredIcon.svg"
					alt="Featured Icon"
					className={classes.featuredIcon}
				/>
				<span>FEATURED</span>
			</div>
		)}
		<div className={classes.cardContent}>
			<div className={classes.cardTitleContainer}>
				<Typography size="xl" type="body" variant="secondary" weight="regular" className={classes.title}>
					{title}
				</Typography>
				{titleDescription && (
					<Typography size="sm" type="body" variant="secondary" weight="regular" className={classes.titleDescription}>
						{titleDescription}
					</Typography>
				)}
			</div>
			<Typography size="sm" type="body" variant="secondary" weight="regular" className={classes.description}>
				{description}
			</Typography>
		</div>
		<div className={classes.buttonContainer}>
			<Button variant="secondary" size="md" className={classes.button}>
				KNOW MORE
			</Button>
		</div>
	</section>
);
