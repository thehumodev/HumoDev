import React, { useRef, useEffect, useState } from "react";
import styles from "./autoPlaySection.module.scss";

interface AutoPlaySectionProps {
  onComplete: () => void;
}

const AutoPlaySection: React.FC<AutoPlaySectionProps> = ({ onComplete }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoLoaded, setVideoLoaded] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Force reload the video source on mount
    video.load();

    const handleLoadedData = () => {
      console.log("Video loaded successfully");
      setVideoLoaded(true);
      video.play()
        .then(() => console.log("Video started playing"))
        .catch((err) => console.error("Play failed:", err));
    };

    const handleEnded = () => {
      console.log("Video ended");
      onComplete();
    };

    const handleError = (e: any) => {
      console.error("Video error:", e);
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
          preload="metadata"
          controls={false}
          onContextMenu={(e) => e.preventDefault()}
        >
          <source src="/assets/0000-0110.webm" type="video/webm" />
          Your browser does not support the video tag.
        </video>
      </div>
    </div>
  );
};

export default AutoPlaySection;