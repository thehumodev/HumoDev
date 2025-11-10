import { Typography } from "@/components"
import classes from './heroSection.module.scss'
import { Button } from '@/components/button/button';

export function HeroSection() {
  return (
    <div className={classes.mainContainer}>
      <div className={classes.headerContainer}>
        <div className={classes.textContainer}>
          <span className={classes.mainText}>
            <span style={{paddingRight: '12px'}}>Build </span>
            
            <span> fo</span>
            <span style={{ paddingRight: '4px' }}>r</span>
            ward,
          </span>

          <span className={classes.secondaryText}>together.</span>
        </div>
        <div className={classes.subTextContainer}>
          <Typography className={classes.subText} size="md" type="body" variant="primary" weight="medium">We work together with businesses (of all sizes), to help them thrive with tailored digital solutions.</Typography>
        </div>
        <Button variant='primary' size="md" className={classes.button}>BUILD NOW</Button>
      </div>


      {/* <div>
        <video
          className={classes.image}
          autoPlay
          muted
          playsInline
        >
          <source src="/assets/video/handAnimation.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div> */}
      <div className={classes.handsContainer}>
        <img src="/assets/images/leftHand.png" alt="Left hand" className={classes.handImage} />
        <img src="/assets/images/rightHand.png" alt="Right hand" className={classes.handImage} />
      </div>
    </div >
  );
}
