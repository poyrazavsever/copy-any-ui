import { Anybody, Onest } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./game-skills.module.css";
import { Trainer } from "./trainer";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"] });
const body = Onest({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#f3b9ac",
  "--sec-fg": "#17372b",
  "--sec-muted": "#4f4236",
  "--sec-accent": "#17543a",
  "--sec-accent-fg": "#fdf6ee",
  "--sec-card": "#fdf3ec",
  "--sec-shade": "#9a3f35",
  "--sec-leaf": "#4f9a3c",
  "--sec-bud": "#dcefad",
  "--sec-wood": "#7d5a49",
  "--sec-ground": "#17543a",
  "--sec-root": "#2547d6",
  "--sec-blade": "#ee6a10",
  "--sec-weather": "#842b71",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function GameSkillsSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="skills-title">
      <Trainer />
    </section>
  );
}
