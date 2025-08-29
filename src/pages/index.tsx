import styles from "../app.module.scss";
import InitialSection from "./initialSection/initialSection";

export default function Home() {
  return (
    <div className={styles.app}>
      <InitialSection />
    </div>
  );
}
