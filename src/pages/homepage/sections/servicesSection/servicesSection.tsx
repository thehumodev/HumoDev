import { SectionHeading, ServiceCard } from '@/components';
import { Button } from '@/components/button';
import { SERVICES_CARD_DATA } from '@/constants/serviceCard';
import classes from './servicesSection.module.scss';

export const ServicesSection = () => {
	const handleSeeMore = () => {
		console.log('See more clicked');
	};

	return (
		<div className={classes.mainContainer}>
			<SectionHeading
				label="Services"
				heading="Services We Craft Together"
				subheading="From rapid MVP launches to full-scale platforms, every project starts with understanding your vision."
				align="left"
				highlightedText="your vision."
				contentFlexDirection="row"
				justifyContent="space-between"
				className={classes.headingContainer}
				headingWidth="40%"
				subheadingWidth="35%"
			/>

			<div className={classes.cardsWrapper}>
				<div className={classes.cardsContainer}>
					{SERVICES_CARD_DATA.map((service) => (
						<ServiceCard
							key={service.id}
							title={service.title}
							titleDescription={service.titleDescription}
							description={service.description}
							hasFeaturedBadge={service.hasFeaturedBadge}
							variant={service.variant}
							link={service.link}
						/>
					))}
				</div>
				<div className={classes.seeMoreButtonWrapper}>
					<Button variant="secondary" size="md" className={classes.seeMoreButton} onClick={handleSeeMore}>
						See more <span className={classes.arrow}>›</span>
					</Button>
				</div>
			</div>
		</div>
	);
};
