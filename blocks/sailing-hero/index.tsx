import { Bitter, Golos_Text } from "next/font/google";
import { Hero } from "./hero";
import styles from "./sailing-hero.module.css";

const display = Bitter({ subsets: ["latin"], variable: "--hero-font-display" });
const body = Golos_Text({ subsets: ["latin"], variable: "--hero-font-body" });

export default function SailingHeroPage() {
  return (
    <div className={`${display.variable} ${body.variable} ${styles.root}`}>
      <Hero />
    </div>
  );
}
