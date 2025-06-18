import React from "react";
import { motion } from "framer-motion";
import styles from "./heroSection.module.scss";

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
  return (
    <motion.div
      initial={{ backgroundColor: "#0000FF" }} // Blue color
      animate={{ backgroundColor: "#000000" }} // Black color
      transition={{
        duration: transitionDuration,
        ease: "easeInOut",
      }}
      onAnimationComplete={onAnimationComplete}
      className={styles.container}
    >
      <div className={styles.logoContainer}>
        <img
          src="/assets/icons/HumoLogo.svg"
          alt="Humo Logo"
          className={`${styles.logo} ${logoClassName}`}
          style={{
            width: typeof logoSize === "number" ? `${logoSize}px` : logoSize,
            height: typeof logoSize === "number" ? `${logoSize}px` : logoSize,
            marginTop: 26,
          }}
        />
      </div>
    </motion.div>
  );
};
