import { Typography } from "@/components"
import classes from './heroSection.module.scss'

export function HeroSection() {
  return (
    <div className={classes.mainContainer}>
        <div>
            <div className={classes.textContainer}>
                <span className={classes.mainText}>Build</span>
                <span className={classes.mainText}>Forward,</span>
                <span className={classes.secondaryText}>together</span>
            {/* <Typography size="xxl" type="body" variant="primary">Build Forward,</Typography>
            <Typography size="xl" type="heading" variant="italic"> together.</Typography> */}
            </div>
            <div>

            </div>
        </div>
    </div>
  );
}
