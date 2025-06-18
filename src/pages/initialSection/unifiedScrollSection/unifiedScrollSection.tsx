import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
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

  // Use the custom frame loader hook
  const { imagesLoaded, currentCachedImage, loadingProgress } = useFrameLoader({
    firstFrame: FIRST_FRAME,
    lastFrame: LAST_FRAME,
    currentFrame,
    onFramesReady,
  });

  useEffect(() => {
    const scrollManager = ScrollManager.getInstance();

    const unsubscribe = scrollManager.subscribe((state) => {
      console.log(
        `🎯 ScrollManager state: section=${state.currentSection}, frame=${
          state.currentFrame
        }, progress=${state.scrollProgress.toFixed(3)}`
      );

      if (state.currentSection !== localSection) {
        console.log(
          `🔥 SECTION CHANGING: ${localSection} → ${state.currentSection}`
        );
        setLocalSection(state.currentSection);
      }

      if (state.currentSection === "animation") {
        setCurrentFrame(state.currentFrame);
      }

      if (state.currentFrame >= LAST_FRAME) {
        console.log(
          `🚨 Reached frame ${state.currentFrame} - section is '${state.currentSection}'`
        );
        if (state.currentSection === "final") {
          console.log("✅ FINAL SECTION DETECTED - Should show Humo text!");
        }
      }
    });

    return unsubscribe;
  }, [LAST_FRAME, localSection]);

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
          ) : // Fallback img tag method (less smooth but works)
          imagesLoaded && currentCachedImage ? (
            <img
              src={currentCachedImage.src}
              alt={`Animation frame ${currentFrame}`}
              className={styles.frameImage}
              style={{
                display: "block",
                opacity: 1,
                transition: "none",
                width: "100%",
                height: "100%",
                objectFit: "contain",
              }}
              onLoad={() =>
                console.log(`✅ Frame ${currentFrame} displayed from cache`)
              }
            />
          ) : (
            // Enhanced loading state with progress
            <div
              style={{
                backgroundColor: "#000",
                width: "100%",
                height: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "column",
                gap: "20px",
              }}
            >
              <p style={{ color: "white", fontSize: "18px" }}>
                Loading frames... ({loadingProgress.loaded}/
                {loadingProgress.total})
              </p>
              <div
                style={{
                  width: "300px",
                  height: "4px",
                  backgroundColor: "#333",
                  borderRadius: "2px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${loadingProgress.percentage}%`,
                    height: "100%",
                    backgroundColor: "#fff",
                    transition: "width 0.3s ease",
                  }}
                />
              </div>
              <p style={{ color: "#999", fontSize: "14px" }}>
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
