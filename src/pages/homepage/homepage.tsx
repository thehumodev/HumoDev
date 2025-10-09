import { Navbar } from "@/common";
import classes from "./homepage.module.scss";
import { HeroSection } from "./sections";

export function HomePage() {
  return (
    <div>
      <Navbar />
      <div className={classes.container}>
        <HeroSection />
      </div>
    </div>
  );
}
