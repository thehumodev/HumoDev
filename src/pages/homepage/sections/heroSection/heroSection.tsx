import { Typography } from "@/components"
import classes from './heroSection.module.scss'
import { Button } from '@/components/button/button';
import BlurText from "@/components/animations/AnimationText/BlurText";




export function HeroSection() {
  return (
    <div className={classes.mainContainer}>
      <div className={classes.headerContainer}>
        <div className={classes.textContainer}>
          <BlurText
            text="Build forward, together."
            delay={200}
            animateBy="words"
            direction="bottom"
             stepDuration={0.4}
             threshold={0.1}
            className={classes.secondaryText}
          />
          {/* <span className={classes.mainText}>
            Build fo
            <span style={{paddingRight:'4px'}}>r</span>
            ward,
          </span>

          <span className={classes.secondaryText}>together.</span> */}
        </div>
        <div className={classes.subTextContainer}>
          <Typography className={classes.subText} size="md" type="body" variant="primary" weight="medium">We work together with businesses (of all sizes), to help them thrive with tailored digital solutions.</Typography>
        </div>
        <Button variant='primary' size="md" className={classes.button}>BUILD NOW</Button>
      </div>


      <div>
        {/* this is the place to add image */}
      </div>

    </div >
  );
}
