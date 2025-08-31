import AutoPlaySection from "./autoPlaySection/autoPlaySection";
import { HeroSection } from "@/pages/heroSection/logoAnimationSection";
import { useInitialSection } from "@/hooks/useInitialSection";

function InitialSection() {
  const { showVideo, showHero, handleVideoComplete } = useInitialSection();

  return (
    <>
      {showVideo && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 30,
          }}
        >
          <AutoPlaySection onComplete={handleVideoComplete} />
        </div>
      )}

      {showHero && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 30,
          }}
        >
          <HeroSection />
        </div>
      )}
    </>
  );
}

export default InitialSection;
