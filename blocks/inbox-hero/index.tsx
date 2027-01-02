import { Wix_Madefor_Display, Wix_Madefor_Text } from "next/font/google";
import { Hero } from "./hero";
import styles from "./inbox-hero.module.css";

const display = Wix_Madefor_Display({ subsets: ["latin"], variable: "--hero-font-display" });
const body = Wix_Madefor_Text({ subsets: ["latin"], variable: "--hero-font-body" });

export default function InboxHero() {
  return (
    <div className={`${display.variable} ${body.variable} ${styles.root}`}>
      <Hero />
    </div>
  );
}
