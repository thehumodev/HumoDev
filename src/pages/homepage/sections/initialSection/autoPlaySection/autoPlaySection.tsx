import React, { useRef, useEffect, useState } from "react";
import styles from "./autoPlaySection.module.scss";

interface AutoPlaySectionProps {
  onComplete: (scaleData: VideoScaleData) => void;
}

export interface VideoScaleData {
  scale: number;
  videoWidth: number;
  videoHeight: number;
}

const VIDEO_NATURAL_WIDTH = 1755;
const VIDEO_NATURAL_HEIGHT = 848;

export const AutoPlaySection: React.FC<AutoPlaySectionProps> = ({
  onComplete,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoLoaded, setVideoLoaded] = useState(false);

  const calculateVideoScale = (): VideoScaleData => {
    const video = videoRef.current;
    if (!video) {
      return {
        scale: 1,
        videoWidth: VIDEO_NATURAL_WIDTH,
        videoHeight: VIDEO_NATURAL_HEIGHT,
      };
    }

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Calculate scale needed to cover the viewport (same logic as object-fit: cover)
    const scaleX = viewportWidth / VIDEO_NATURAL_WIDTH;
    const scaleY = viewportHeight / VIDEO_NATURAL_HEIGHT;
    const scale = Math.max(scaleX, scaleY);

    return {
      scale,
      videoWidth: VIDEO_NATURAL_WIDTH * scale,
      videoHeight: VIDEO_NATURAL_HEIGHT * scale,
    };
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const controller = new AbortController();
    const { signal } = controller;

    video.load();

    const handleLoadedData = () => {
      setVideoLoaded(true);
      video.play().catch((err) => console.error("Play failed:", err));
    };

    const handleEnded = () => {
      const scaleData = calculateVideoScale();
      onComplete(scaleData);
    };

    const handleError = (e: Event) => {
      const target = e.target as HTMLVideoElement;
      console.error("Video error:", target.error);
    };

    video.addEventListener("loadeddata", handleLoadedData, { signal });
    video.addEventListener("ended", handleEnded, { signal });
    video.addEventListener("error", handleError, { signal });

    return () => controller.abort();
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
          <source src="/assets/video/laptopAnimation.webm" type="video/webm" />
          Your browser does not support the video tag.
        </video>
      </div>
    </div>
  );
};
