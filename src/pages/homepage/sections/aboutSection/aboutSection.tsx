import { Button, SectionHeading, SectionLabel } from '@/components'
import classes from './aboutSection.module.scss'


export const AboutSection = () => {
    return (
        <div className={classes.mainContainer}>
            <div className={classes.textContainer}>

                <SectionLabel className={classes.labelContainer}
                    text='ABOUT' />
                <SectionHeading heading='Harmony in Unified Modern Operations'
                    subheading="HUMO™ is a brand and technology agency that brings together design excellence, technical precision, and strategic clarity."
                    align='center'
                    flexDirection='column'
                    justifyContent='center'
                    className={classes.headingContainer}
                    
                />
                </div>
            <Button size='md'
                variant='ghost'
                as='link'
                href=''
                className={classes.button}>KNOW MORE</Button>
        </div>
    );

}