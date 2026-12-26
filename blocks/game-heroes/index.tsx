import { Bagel_Fat_One, Rubik } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./game-heroes.module.css";
import { Picker } from "./picker";

const display = Bagel_Fat_One({ subsets: ["latin"], weight: "400" });
const body = Rubik({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ff8126",
  "--sec-fg": "#38091f",
  "--sec-muted": "#531630",
  "--sec-accent": "#38091f",
  "--sec-accent-fg": "#fff1dc",
  "--sec-glow": "#ffa14f",
  "--sec-field": "#ffc08a",
  "--sec-ultramarine": "#2733cf",
  "--sec-mint": "#8fdfbf",
  "--sec-rose": "#f787ad",
  "--sec-cherry": "#4a0d2b",
  "--sec-cream": "#fff1dc",
  "--sec-wood": "#e9bd84",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function GameHeroesSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="heroes-title">
      <Picker />
    </section>
  );
}
