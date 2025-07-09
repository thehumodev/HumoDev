import { useState, useEffect, useCallback } from "react";
import { ScrollManager, ScrollState } from "@/utils/scrollManager";

interface UseInitialSectionReturn {
  handleVideoComplete: () => void;
  handleFramesReady: () => void;
  showVideo: boolean;
  showFrames: boolean;
  framesReady: boolean;
  videoEnded: boolean;
  showScrollSection: boolean;
}

interface UseInitialSectionProps {
  onScrollStateChange: (state: ScrollState) => void;
}

/**
 * Hook managing the transition between video playback and frame-based scrolling
 */
export const useInitialSection = ({
  onScrollStateChange,
}: UseInitialSectionProps): UseInitialSectionReturn => {
  const [framesReady, setFramesReady] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const [showScrollSection, setShowScrollSection] = useState(false);

  const handleVideoComplete = useCallback(() => {
    setVideoEnded(true);
  }, []);

  const handleFramesReady = useCallback(() => {
    setFramesReady(true);
  }, []);

  // Transition to scroll section when both video and frames are ready
  useEffect(() => {
    if (videoEnded && framesReady && !showScrollSection) {
      const timer = setTimeout(() => {
        const scrollManager = ScrollManager.getInstance();
        scrollManager.setScrollLock(false);

        setShowScrollSection(true);

        // Update scroll state
        const stateUpdateTimer = setTimeout(() => {
          const currentState = scrollManager.getCurrentState();
          onScrollStateChange(currentState);
        }, 100);

        return () => clearTimeout(stateUpdateTimer);
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [videoEnded, framesReady, showScrollSection, onScrollStateChange]);

  const showVideo = !showScrollSection;
  const showFrames = showScrollSection;

  return {
    handleVideoComplete,
    handleFramesReady,
    showVideo,
    showFrames,
    framesReady,
    videoEnded,
    showScrollSection,
  };
};
