import { Navbar } from "@/common";
import classes from "./homepage.module.scss";
import { HeroSection,AboutSection, ServicesSection } from "./sections";


export function HomePage() {
  return (
    <div>
      <Navbar />
      <div className={classes.container}>
        <HeroSection />
        <AboutSection/>
        <ServicesSection/>
        <AboutSection/>
        
      </div>
    </div>
  );
}