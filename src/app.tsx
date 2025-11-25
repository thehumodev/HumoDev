import { useState } from "react";
import styles from "./app.module.scss";
import { HomePage } from "./pages/homepage";
import { InitialSection } from "./pages/homepage/sections/initialSection";

function App() {
  const [showMainPage, setShowMainPage] = useState<boolean>(false);

  return (
    <div className={styles.app}>
      {showMainPage ? (
        <HomePage />
      ) : (
        <InitialSection setShowMainPage={setShowMainPage} />
      )}
    </div>
  );
}

export default App;
