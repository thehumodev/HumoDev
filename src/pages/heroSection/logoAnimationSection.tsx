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
  logoSize = 295,
  logoClassName = "",
  transitionDuration = 1,
  onAnimationComplete,
}) => {
  const backgroundControls = useAnimationControls();
  const logoControls = useAnimationControls();
  const isFirstLoad = sessionStorage.getItem("videoPlayed") !== "true";

  useEffect(() => {
    const runAnimationSequence = async () => {
      try {
        // Wait a moment, then start the sequence
        await new Promise((resolve) => setTimeout(resolve, 250));

        // Step 1: Fade background to black
        await backgroundControls.start({
          backgroundColor: "#000000",
          transition: {
            duration: transitionDuration,
            ease: "easeInOut",
          },
        });

        // Step 2: Wait (longer if first load)
        await new Promise((resolve) =>
          setTimeout(resolve, isFirstLoad ? 1500 : 250)
        );

        // Step 3: Fade logo to black over 0.75 seconds
        await logoControls.start({
          opacity: 0,
          transition: {
            duration: 0.75,
            ease: "easeInOut",
          },
        });

        // Mark video as played once logo animation completes
        sessionStorage.setItem("videoPlayed", "true");
        console.log('comekot')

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
    logoControls,
    transitionDuration,
    onAnimationComplete,
    isFirstLoad,
  ]);

  return (
    <motion.div
      initial={{ backgroundColor: isFirstLoad ? "#160FFD" : "black" }}
      animate={backgroundControls}
      className={styles.container}
    >
      <motion.div
        className={styles.logoContainer}
        initial={{ opacity: 1 }}
        animate={logoControls}
      >
        <img
          src="/assets/icons/HumoLogo.svg"
          alt="Humo Logo"
          className={`${styles.logo} ${logoClassName}`}
          style={{
            width: typeof logoSize === "number" ? logoSize - 6 : 260,
            height: typeof logoSize === "number" ? logoSize : 260,
            marginTop: 38,
          }}
        />
      </motion.div>
    </motion.div>
  );
};
