import { Epunda_Sans, Epunda_Slab } from "next/font/google";
import styles from "./building-hero.module.css";
import { Hero } from "./hero";

const display = Epunda_Slab({ subsets: ["latin"], variable: "--hero-font-display" });
const body = Epunda_Sans({ subsets: ["latin"], variable: "--hero-font-body" });

export default function BuildingHero() {
  return (
    <div className={`${display.variable} ${body.variable} ${styles.root}`}>
      <Hero />
    </div>
  );
}
