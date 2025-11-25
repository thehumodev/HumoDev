import React, { Dispatch, SetStateAction, useEffect } from "react";
import { motion, useAnimationControls } from "framer-motion";
import styles from "./logoAnimationSection.module.scss";
import { VideoScaleData } from "@/utils";

interface Props {
  logoSize?: number | string;
  logoClassName?: string;
  transitionDuration?: number;
  onAnimationComplete?: () => void;
  setShowMainPage: Dispatch<SetStateAction<boolean>>;
  videoScaleData: VideoScaleData;
}

const STORAGE_KEYS = {
  VIDEO_PLAYED: "videoPlayed",
} as const;

export const LogoAnimation: React.FC<Props> = ({
  logoSize = 340,
  logoClassName = "",
  transitionDuration = 1,
  onAnimationComplete,
  setShowMainPage,
  videoScaleData,
}) => {
  const backgroundControls = useAnimationControls();
  const logoControls = useAnimationControls();
  const isFirstLoad =
    sessionStorage.getItem(STORAGE_KEYS.VIDEO_PLAYED) !== "true";

  // Apply the same scale as the video
  const scaledLogoSize =
    typeof logoSize === "number"
      ? logoSize * videoScaleData.scale
      : parseFloat(String(logoSize)) * videoScaleData.scale;

  useEffect(() => {
    const runAnimationSequence = async () => {
      try {
        await new Promise((resolve) => setTimeout(resolve, 250));

        await backgroundControls.start({
          backgroundColor: "#000000",
          transition: {
            duration: transitionDuration,
            ease: "easeInOut",
          },
        });

        await new Promise((resolve) =>
          setTimeout(resolve, isFirstLoad ? 1500 : 250)
        );

        await logoControls.start({
          opacity: 0,
          transition: {
            duration: 0.75,
            ease: "easeInOut",
          },
        });

        await new Promise((resolve) => setTimeout(resolve, 250));

        sessionStorage.setItem(STORAGE_KEYS.VIDEO_PLAYED, "true");
        setShowMainPage(true);

        onAnimationComplete?.();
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
    setShowMainPage,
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
            width: scaledLogoSize - 6,
            height: scaledLogoSize,
            marginTop: 40 * videoScaleData.scale, // Scale margin too if needed
            transform: `scaleY(1.055)`,
          }}
        />
      </motion.div>
    </motion.div>
  );
};
