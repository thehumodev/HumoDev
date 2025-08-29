import React, { useRef, useEffect, useState } from "react";
import styles from "./autoPlaySection.module.scss";

interface AutoPlaySectionProps {
  onComplete: () => void;
}

const AutoPlaySection: React.FC<AutoPlaySectionProps> = ({ onComplete }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.src = "/assets/0000-0110.webm";

    const handleLoadedData = () => {
      console.log("Video loaded, attempting to play");
      setVideoLoaded(true);

      video
        .play()
        .then(() => {
          console.log("Video started playing");
          setIsPlaying(true);
        })
        .catch((error) => {
          console.error("Video autoplay failed:", error);
          // Don't call onComplete here - let user interact first
        });
    };

    const handlePlaying = () => {
      console.log("Video is now playing");
      setIsPlaying(true);
    };

    const handleEnded = () => {
      console.log("Video ended naturally");
      setIsPlaying(false);
      onComplete();
    };

    const handleError = (e: Event) => {
      console.error("Video error:", e);
      // Only call onComplete if we never started playing
      if (!isPlaying) {
        console.log("Video failed to load/play, transitioning after delay");
        setTimeout(() => {
          onComplete();
        }, 2000); // Increased delay to be sure
      }
    };

    const handleCanPlay = () => {
      console.log("Video can play");
    };

    video.addEventListener("loadeddata", handleLoadedData);
    video.addEventListener("playing", handlePlaying);
    video.addEventListener("error", handleError);
    video.addEventListener("ended", handleEnded);
    video.addEventListener("canplay", handleCanPlay);

    return () => {
      video.removeEventListener("loadeddata", handleLoadedData);
      video.removeEventListener("playing", handlePlaying);
      video.removeEventListener("error", handleError);
      video.addEventListener("ended", handleEnded);
      video.removeEventListener("canplay", handleCanPlay);
    };
  }, [onComplete, isPlaying]);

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
          controlsList="nodownload nofullscreen noremoteplaybook"
          controls={false}
          poster=""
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
