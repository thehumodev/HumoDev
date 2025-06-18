import React, { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import styles from "./autoPlaySection.module.scss";
import { ScrollState } from "@/utils/scrollManager";

interface AutoPlaySectionProps {
  onComplete: () => void;
  scrollState: ScrollState;
  videoEnded?: boolean;
}

const AutoPlaySection: React.FC<AutoPlaySectionProps> = ({
  onComplete,
  videoEnded = false,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoLoaded, setVideoLoaded] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadedData = () => {
      setVideoLoaded(true);
      console.log("🎬 Video loaded, starting playback");
      video.play().catch((error) => {
        console.error("Video autoplay failed:", error);
      });
    };

    const handleEnded = () => {
      console.log("🎬 Video ended, keeping last frame visible");
      onComplete();
    };

    const handleError = (e: Event) => {
      console.error("Video error:", e);
      setTimeout(() => {
        onComplete();
      }, 1000);
    };

    video.addEventListener("loadeddata", handleLoadedData);
    video.addEventListener("ended", handleEnded);
    video.addEventListener("error", handleError);

    return () => {
      video.removeEventListener("loadeddata", handleLoadedData);
      video.removeEventListener("ended", handleEnded);
      video.removeEventListener("error", handleError);
    };
  }, [onComplete]);

  return (
    <div className={styles.container}>
      <div className={styles.background} />

      <div className={styles.videoContainer}>
        <video
          ref={videoRef}
          className={`${styles.video} ${videoLoaded ? styles.videoLoaded : ""}`}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture={true}
          controlsList="nodownload nofullscreen noremoteplayback"
          controls={false}
          poster=""
          onContextMenu={(e) => e.preventDefault()}
        >
          <source src="/assets/intro.webm" type="video/webm" />
          Your browser does not support the video tag.
        </video>

        {videoEnded && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className={styles.scrollHint}
          >
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className={styles.scrollIcon}
            >
              ↓
            </motion.div>
            <p className={styles.scrollText}>Scroll to continue</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default AutoPlaySection;
