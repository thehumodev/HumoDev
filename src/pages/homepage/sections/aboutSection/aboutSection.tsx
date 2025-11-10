import { Button, SectionHeading } from '@/components'
import classes from './aboutSection.module.scss'

export const AboutSection = () => {
    return (
        <div className={classes.mainContainer}>
            <div className={classes.textContainer}>
                <SectionHeading
                    label="ABOUT"
                    heading="Harmony in Unified Modern Operations"
                    subheading="HUMO™ is a brand and technology agency that brings together design excellence, technical precision, and strategic clarity."
                    align="center"
                    highlightedText='HUMO™'
                    contentFlexDirection="column"
                    justifyContent="center"
                    className={classes.headingContainer}
                    subheadingWidth='80%'
                    button={
                        <Button
                            size="md"
                            variant="ghost"
                            as="link"
                            href=""
                            className={classes.button}
                        >
                            Know More
                        </Button>
                    }
                />
            </div>
        </div>
    );
}