import { useState, useCallback, useEffect } from "react";

interface UseInitialSectionReturn {
  handleVideoComplete: () => void;
  showVideo: boolean;
  showLogoAnimation: boolean;
}

/**
 * Hook managing the transition between video playback and hero section
 * Video only plays once per browser tab session (marked complete after logo animation)
 */
export const useInitialSection = (): UseInitialSectionReturn => {
  const [videoEnded, setVideoEnded] = useState(false);
  const [videoAlreadyPlayed, setVideoAlreadyPlayed] = useState(false);

  useEffect(() => {
    // Check if video has already been played in this tab session
    const hasPlayed = sessionStorage.getItem("videoPlayed") === "true";
    setVideoAlreadyPlayed(hasPlayed);
    
    if (hasPlayed) {
      // Skip video, go directly to hero
      setVideoEnded(true);
    }
  }, []);

  const handleVideoComplete = useCallback(() => {
    // Just transition to hero, don't mark as played yet
    setVideoEnded(true);
  }, []);

  const showVideo = !videoEnded && !videoAlreadyPlayed;
  const showLogoAnimation = videoEnded || videoAlreadyPlayed;

  return {
    handleVideoComplete,
    showVideo,
    showLogoAnimation,
  };
};