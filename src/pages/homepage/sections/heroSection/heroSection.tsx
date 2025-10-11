import { Typography } from "@/components"
import classes from './heroSection.module.scss'
import { Button } from '@/components/button/button';
export function HeroSection() {
  return (
    <div className={classes.mainContainer}>
      <div className={classes.headerContainer}>
        <div className={classes.textContainer}>
          <span className={classes.mainText}>Build forward,</span>
          <span className={classes.secondaryText}>together.</span>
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
