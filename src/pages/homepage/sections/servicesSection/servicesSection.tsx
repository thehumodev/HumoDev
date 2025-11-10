import { SectionHeading, SectionLabel } from '@/components'
import classes from './servicesSection.module.scss'

export const ServicesSection = () => {
    return (
        <div className={classes.mainContainer}>
            <SectionLabel className={classes.labelContainer}
                text='Services' />
            <SectionHeading 
                heading={'Services We Craft Together'}
                subheading="From rapid MVP launches to full-scale platforms, every project starts with understanding your vision."
                align='left'
                flexDirection='row'
                justifyContent='space-between'
                className={classes.headingContainer}
                headingWidth='40%'
                subheadingWidth='45%'
               />
        </div>
    );
}