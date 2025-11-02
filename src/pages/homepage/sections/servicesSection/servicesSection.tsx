import { SectionHeading, SectionLabel } from '@/components'
import classes from './servicesSection.module.scss'
import BlurText from '@/components/animations/AnimationText/BlurText';

export const ServicesSection = () => {
    return (
        <div className={classes.mainContainer}>
            <SectionLabel className={classes.labelContainer}
                text='Services' />
            <SectionHeading heading={
                <BlurText
                    text="Services We Craft Together"
                    delay={200} 
                    animateBy="words"
                    direction="bottom"
                    threshold={0.1}
                    stepDuration={0.5}
                />
            }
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