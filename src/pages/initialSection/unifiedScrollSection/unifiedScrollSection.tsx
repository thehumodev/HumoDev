import React, { useState, useEffect, useRef } from "react";
import styles from "./UnifiedScrollSection.module.scss";
import { ScrollManager, ScrollState } from "@/utils/scrollManager";
import { useFrameLoader } from "@/hooks/useFrameLoader";
import { HeroSection } from "@/pages/heroSection/logoAnimationSection";

interface UnifiedScrollSectionProps {
  scrollState: ScrollState;
  onFramesReady?: () => void;
}

const UnifiedScrollSection: React.FC<UnifiedScrollSectionProps> = ({
  onFramesReady,
}) => {
  const FIRST_FRAME = 59;
  const LAST_FRAME = 120;

  const [currentFrame, setCurrentFrame] = useState(FIRST_FRAME);
  const [localSection, setLocalSection] = useState<
    "video" | "animation" | "final"
  >("animation");
  const containerRef = useRef<HTMLDivElement>(null);

  const { imagesLoaded, currentCachedImage, loadingProgress } = useFrameLoader({
    firstFrame: FIRST_FRAME,
    lastFrame: LAST_FRAME,
    currentFrame,
    onFramesReady,
  });

  useEffect(() => {
    const scrollManager = ScrollManager.getInstance();

    const unsubscribe = scrollManager.subscribe((state) => {
      if (state.currentSection !== localSection) {
        setLocalSection(state.currentSection);
      }

      if (state.currentSection === "animation") {
        setCurrentFrame(state.currentFrame);
      }
    });

    return unsubscribe;
  }, [localSection]);

  const showFinalSection = localSection === "final";

  return (
    <div
      ref={containerRef}
      className={styles.container}
      data-testid="unified-scroll"
    >
      <div className={styles.fixedViewport}>
        <div
          className={styles.animationSection}
          data-testid="animation-section"
          style={{
            display: showFinalSection ? "none" : "flex",
            zIndex: 10,
          }}
        >
          {imagesLoaded && currentCachedImage ? (
            <canvas
              ref={(canvas) => {
                if (canvas && currentCachedImage) {
                  const ctx = canvas.getContext("2d");
                  if (ctx) {
                    canvas.width = currentCachedImage.width;
                    canvas.height = currentCachedImage.height;
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(currentCachedImage, 0, 0);
                  }
                }
              }}
              className={styles.frameImage}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                backgroundColor: "#000",
              }}
            />
          ) : (
            <div className={styles.loadingContainer}>
              <p className={styles.loadingText}>
                Loading frames... ({loadingProgress.loaded}/
                {loadingProgress.total})
              </p>
              <div className={styles.progressBar}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${loadingProgress.percentage}%` }}
                />
              </div>
              <p className={styles.progressText}>
                {loadingProgress.percentage}%
              </p>
            </div>
          )}
        </div>

        <div
          className={styles.finalSection}
          style={{
            display: showFinalSection ? "flex" : "none",
            zIndex: 20,
          }}
        >
          {showFinalSection && <HeroSection />}
        </div>
      </div>
    </div>
  );
};

export default UnifiedScrollSection;
