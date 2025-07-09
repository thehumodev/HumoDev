import { useState, useEffect } from "react";
import styles from "../app.module.scss";
import { ScrollState, ScrollManager } from "@/utils/scrollManager";
import InitialSection from "./initialSection/initialSection";

export default function Home() {
  const [scrollState, setScrollState] = useState<ScrollState>({
    currentSection: "video",
    currentFrame: 59,
    scrollProgress: 0,
    totalScroll: 0,
    isScrollLocked: true,
  });

  useEffect(() => {
    const scrollManager = ScrollManager.getInstance();
    scrollManager.initialize();

    const unsubscribe = scrollManager.subscribe((state) => {
      console.log("📬 App received ScrollManager update:", state);
      setScrollState((prevState) => {
        const newState = { ...state };
        console.log(
          `🔄 App state update: ${prevState.currentSection} → ${newState.currentSection}, frame: ${newState.currentFrame}`
        );
        return newState;
      });
    });

    return () => {
      unsubscribe();
      scrollManager.destroy();
    };
  }, []);

  const handleScrollStateChange = (state: ScrollState) => {
    setScrollState(state);
  };

  return (
    <div className={styles.app}>
      <InitialSection
        scrollState={scrollState}
        onScrollStateChange={handleScrollStateChange}
      />
    </div>
  );
}