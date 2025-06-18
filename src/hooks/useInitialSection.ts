import { useState, useEffect, useCallback } from "react";
import { ScrollManager, ScrollState } from "@/utils/scrollManager";

interface UseInitialSectionReturn {
  // Handlers
  handleVideoComplete: () => void;
  handleFramesReady: () => void;

  // Display states
  showVideo: boolean;
  showFrames: boolean;

  // Individual states (for debugging/logging)
  framesReady: boolean;
  videoEnded: boolean;
  showScrollSection: boolean;
}

interface UseInitialSectionProps {
  onScrollStateChange: (state: ScrollState) => void;
}

export const useInitialSection = ({
  onScrollStateChange,
}: UseInitialSectionProps): UseInitialSectionReturn => {
  const [framesReady, setFramesReady] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const [showScrollSection, setShowScrollSection] = useState(false);

  const handleVideoComplete = useCallback(() => {
    console.log("🎬 Video complete");
    setVideoEnded(true);
  }, []);

  const handleFramesReady = useCallback(() => {
    console.log("🖼️ Frames ready!");
    setFramesReady(true);
  }, []);

  // Complex transition logic
  useEffect(() => {
    if (videoEnded && framesReady && !showScrollSection) {
      console.log("🚀 Both ready - transitioning to scroll section");

      const timer = setTimeout(() => {
        const scrollManager = ScrollManager.getInstance();
        scrollManager.setScrollLock(false);
        console.log("✅ Scroll unlocked!");

        // Show scroll section
        setShowScrollSection(true);
        console.log("👁️ Showing scroll section");

        // Force state update
        const stateUpdateTimer = setTimeout(() => {
          const currentState = scrollManager.getCurrentState();
          console.log("🔄 Forcing state update:", currentState);
          onScrollStateChange(currentState);
        }, 100);

        return () => clearTimeout(stateUpdateTimer);
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [videoEnded, framesReady, showScrollSection, onScrollStateChange]);

  // Derived states
  const showVideo = !showScrollSection;
  const showFrames = showScrollSection;

  // Debug logging
  console.log(
    `🎯 useInitialSection State: videoEnded=${videoEnded}, framesReady=${framesReady}, showScrollSection=${showScrollSection}, showVideo=${showVideo}, showFrames=${showFrames}`
  );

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
