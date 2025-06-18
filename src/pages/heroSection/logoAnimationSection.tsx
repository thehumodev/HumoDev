import React, { useEffect } from "react";
import { motion, useAnimationControls } from "framer-motion";
import styles from "./logoAnimationSection.module.scss";

interface HeroSectionProps {
  logoSize?: number | string;
  logoClassName?: string;
  transitionDuration?: number;
  onAnimationComplete?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  logoSize = 260,
  logoClassName = "",
  transitionDuration = 2.0,
  onAnimationComplete,
}) => {
  const backgroundControls = useAnimationControls();
  const logoContainerControls = useAnimationControls();
  const logoImageControls = useAnimationControls();
  const navbarControls = useAnimationControls();

  useEffect(() => {
    const runAnimationSequence = async () => {
      try {
        // Phase 1: Background transition (blue to black)
        await backgroundControls.start({
          backgroundColor: "#000000",
          transition: {
            duration: transitionDuration,
            ease: "easeInOut",
          },
        });

        // Phase 2: Wait 0.5 seconds, then move logo to corner
        await new Promise((resolve) => setTimeout(resolve, 500));

        // Calculate final position (100px left of center)
        const screenWidth = window.innerWidth;
        const centerX = screenWidth / 2;
        const finalX = centerX - 125; // 100px left of center

        // Animate container position and image size simultaneously
        await Promise.all([
          logoContainerControls.start({
            x: finalX - centerX, // Relative to current center position
            y: 24 - window.innerHeight / 2, // 48px from top (relative to center)
            transition: {
              duration: 1.0,
              ease: "easeInOut",
            },
          }),
          logoImageControls.start({
            width: 70,
            height: 70,
            transition: {
              duration: 1.0,
              ease: "easeInOut",
            },
          }),
        ]);

        // Phase 3: Show navbar while keeping logo in position
        await navbarControls.start({
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.5,
            ease: "easeOut",
          },
        });

        // Animation sequence complete
        if (onAnimationComplete) {
          onAnimationComplete();
        }
      } catch (error) {
        console.error("Animation sequence error:", error);
      }
    };

    runAnimationSequence();
  }, [
    backgroundControls,
    logoContainerControls,
    logoImageControls,
    navbarControls,
    transitionDuration,
    onAnimationComplete,
  ]);

  return (
    <motion.div
      initial={{ backgroundColor: "#0000FF" }}
      animate={backgroundControls}
      className={styles.container}
    >
      <motion.div
        className={styles.logoContainer}
        initial={{
          x: 0,
          y: 0,
          opacity: 1,
        }}
        animate={logoContainerControls}
      >
        <motion.img
          initial={{
            width: typeof logoSize === "number" ? logoSize : 260,
            height: typeof logoSize === "number" ? logoSize : 260,
          }}
          animate={logoImageControls}
          src="/assets/icons/HumoLogo.svg"
          alt="Humo Logo"
          className={`${styles.logo} ${logoClassName}`}
          style={{
            marginTop: 26,
          }}
        />
      </motion.div>

      {/* Centered Navbar (without logo) */}
      <motion.div
        className={styles.navbar}
        initial={{
          opacity: 0,
          y: 0,
        }}
        animate={navbarControls}
      >
        <div className={styles.navCenter}>
          <span className={styles.navItem}>PROJECTS</span>
        </div>

        <motion.button
          className={styles.contactButton}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          CONTACT
        </motion.button>
      </motion.div>
    </motion.div>
  );
};
