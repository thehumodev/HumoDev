import { VideoScaleData } from "@/utils";
import { useState, useCallback, useEffect } from "react";

interface UseInitialSectionReturn {
  handleVideoComplete: (scaleData: VideoScaleData) => void;
  showVideo: boolean;
  showLogoAnimation: boolean;
  videoScaleData: VideoScaleData | null;
}

const STORAGE_KEYS = {
  VIDEO_PLAYED: "videoPlayed",
} as const;

const DEFAULT_SCALE_DATA: VideoScaleData = {
  scale: 1,
  videoWidth: 1755,
  videoHeight: 848,
};

/**
 * Hook managing the transition between video playback and hero section
 * Video only plays once per browser tab session (marked complete after logo animation)
 */
export const useInitialSection = (): UseInitialSectionReturn => {
  const [videoEnded, setVideoEnded] = useState(false);
  const [videoAlreadyPlayed, setVideoAlreadyPlayed] = useState(false);
  const [videoScaleData, setVideoScaleData] = useState<VideoScaleData | null>(
    null
  );

  useEffect(() => {
    const hasPlayed =
      sessionStorage.getItem(STORAGE_KEYS.VIDEO_PLAYED) === "true";
    setVideoAlreadyPlayed(hasPlayed);

    if (hasPlayed) {
      setVideoEnded(true);
      // Calculate scale for returning users
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const scaleX = viewportWidth / DEFAULT_SCALE_DATA.videoWidth;
      const scaleY = viewportHeight / DEFAULT_SCALE_DATA.videoHeight;
      const scale = Math.max(scaleX, scaleY);

      setVideoScaleData({
        scale,
        videoWidth: DEFAULT_SCALE_DATA.videoWidth * scale,
        videoHeight: DEFAULT_SCALE_DATA.videoHeight * scale,
      });
    }
  }, []);

  const handleVideoComplete = useCallback((scaleData: VideoScaleData) => {
    setVideoScaleData(scaleData);
    setVideoEnded(true);
  }, []);

  const showVideo = !videoEnded && !videoAlreadyPlayed;
  const showLogoAnimation = videoEnded || videoAlreadyPlayed;

  return {
    handleVideoComplete,
    showVideo,
    showLogoAnimation,
    videoScaleData,
  };
};
