import { Dela_Gothic_One, Hanken_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./game-title.module.css";
import { TitleScreen } from "./title";

const display = Dela_Gothic_One({ subsets: ["latin"], weight: "400" });
const body = Hanken_Grotesk({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#0d3533",
  "--sec-fg": "#fff6d8",
  "--sec-muted": "#a9cdbb",
  "--sec-accent": "#fff09c",
  "--sec-accent-fg": "#0b2d2c",
  "--sec-coral": "#ee6c51",
  "--sec-coral-deep": "#c8432f",
  "--sec-coral-dark": "#8f2a22",
  "--sec-wing": "#17514d",
  "--sec-deep": "#082524",
  "--sec-line": "#2b6660",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function GameTitleSection() {
  return (
    <section className={s.root} style={theme} aria-label="Oddskerry title screen">
      <TitleScreen />
    </section>
  );
}
