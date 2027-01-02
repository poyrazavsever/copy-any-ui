import { Figtree, Instrument_Serif } from "next/font/google";
import styles from "./consulting-hero.module.css";
import { Hero } from "./hero";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--hero-font-display",
});
const body = Figtree({ subsets: ["latin"], variable: "--hero-font-body" });

export default function ConsultingHero() {
  return (
    <div className={`${display.variable} ${body.variable} ${styles.root}`}>
      <Hero />
    </div>
  );
}
