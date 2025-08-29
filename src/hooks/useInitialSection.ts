import { useState, useCallback } from "react";

interface UseInitialSectionReturn {
  handleVideoComplete: () => void;
  showVideo: boolean;
  showHero: boolean;
}

/**
 * Hook managing the transition between video playback and hero section
 */
export const useInitialSection = (): UseInitialSectionReturn => {
  const [videoEnded, setVideoEnded] = useState(false);

  const handleVideoComplete = useCallback(() => {
    setVideoEnded(true);
  }, []);

  const showVideo = !videoEnded;
  const showHero = videoEnded;

  return {
    handleVideoComplete,
    showVideo,
    showHero,
  };
};