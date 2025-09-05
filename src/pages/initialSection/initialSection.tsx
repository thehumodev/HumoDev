import { Dispatch, SetStateAction } from "react";
import { useInitialSection } from "@/hooks";
import { LogoAnimation } from "./logoAnimation";
import { AutoPlaySection } from "./autoPlaySection";

interface Props {
  setShowMainPage: Dispatch<SetStateAction<boolean>>;
}

export function InitialSection(props: Props) {
  const { setShowMainPage } = props;
  const { showVideo, showLogoAnimation, handleVideoComplete } = useInitialSection();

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

      {showLogoAnimation && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 30,
          }}
        >
          <LogoAnimation setShowMainPage={setShowMainPage}/>
        </div>
      )}
    </>
  );
}

