import { SectionHeading } from '@/components'
import classes from './servicesSection.module.scss'

export const ServicesSection = () => {
    return (
        <div className={classes.mainContainer}>
            <SectionHeading 
                label="Services"
                heading="Services We Craft Together"
                subheading="From rapid MVP launches to full-scale platforms, every project starts with understanding your vision."
                align="left"
                highlightedText='your vision.'
                contentFlexDirection="row"
                justifyContent="space-between"
                className={classes.headingContainer}
                headingWidth="40%"
                subheadingWidth="35%"
            />
        </div>
    );
}