import { Caveat, Hanken_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./gift-cloth.module.css";
import { Wrap } from "./wrap";

const sans = Hanken_Grotesk({ subsets: ["latin"] });
const hand = Caveat({ subsets: ["latin"], weight: "600" });

const theme = {
  "--sec-bg": "#fdf9f4",
  "--sec-fg": "#2d1026",
  "--sec-muted": "#6d5264",
  "--sec-accent": "#2d1026",
  "--sec-accent-fg": "#fdf9f4",
  "--sec-line": "#e4d9d2",
  "--sec-persimmon": "#f4602c",
  "--sec-shade": "#7c1c1f",
  "--sec-dusk": "#5f4a63",
  "--sec-paper": "#fffaf3",
  "--sec-cobalt": "#2047d8",
  "--sec-lemon": "#ffd84a",
  "--sec-moss": "#4b6a28",
  "--sec-lime": "#cfe08a",
  "--sec-pink": "#ff9fc4",
  "--sec-red": "#e0283f",
  "--sec-plum": "#321430",
  "--sec-lilac": "#c9a9ee",
  "--sec-glass": "#24442f",
  "--sec-cork": "#d8a56b",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
  "--font-hand": hand.style.fontFamily,
} as CSSProperties;

export default function GiftClothSection() {
  return (
    <section className={s.root} style={theme} aria-label="Gift wrapping">
      <Wrap />
    </section>
  );
}
