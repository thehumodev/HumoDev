import { useState, useEffect } from "react";
import { ScrollManager, ScrollState } from "./utils/scrollManager";
import styles from "./app.module.scss";
import "./app.scss";
import InitialSection from "./pages/initialSection/initialSection";

function App() {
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

export default App;
