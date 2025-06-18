import { ScrollState } from "@/utils/scrollManager";
import AutoPlaySection from "./autoPlaySection/autoPlaySection";
import UnifiedScrollSection from "./unifiedScrollSection/unifiedScrollSection";
import { useInitialSection } from "@/hooks/useInitialSection";

interface InitialSectionProps {
  scrollState: ScrollState;
  onScrollStateChange: (state: ScrollState) => void;
}

function InitialSection({
  scrollState,
  onScrollStateChange,
}: InitialSectionProps) {
  const {
    handleVideoComplete,
    handleFramesReady,
    showVideo,
    showFrames,
    videoEnded,
  } = useInitialSection({
    onScrollStateChange,
  });

  return (
    <>
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: showVideo ? 30 : 1,
          visibility: showVideo ? "visible" : "hidden",
        }}
      >
        <AutoPlaySection
          onComplete={handleVideoComplete}
          scrollState={scrollState}
          videoEnded={videoEnded}
        />
      </div>

      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: showFrames ? 30 : 1,
          visibility: showFrames ? "visible" : "hidden",
        }}
      >
        <UnifiedScrollSection
          scrollState={scrollState}
          onFramesReady={handleFramesReady}
        />
      </div>
    </>
  );
}

export default InitialSection;
