import { M_PLUS_Rounded_1c } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./habit-knit.module.css";
import { Tracker } from "./tracker";

const rounded = M_PLUS_Rounded_1c({ subsets: ["latin"], weight: ["500", "700", "900"] });

const theme = {
  "--sec-bg": "#3c1148",
  "--sec-fg": "#fff1e4",
  "--sec-muted": "#d6b6dc",
  "--sec-accent": "#ffd66b",
  "--sec-accent-fg": "#3c1148",
  "--sec-line": "#744581",
  "--sec-field": "#4d1d5a",
  "--sec-shadow": "#23062c",
  // Four yarns with a deeper second tone each, and the undyed one.
  "--wool-1": "#ffd66b",
  "--wool-1-deep": "#f29f2c",
  "--wool-2": "#ff8370",
  "--wool-2-deep": "#d93e55",
  "--wool-3": "#85e6bb",
  "--wool-3-deep": "#2ba887",
  "--wool-4": "#86c9ff",
  "--wool-4-deep": "#3f7fe0",
  "--wool-plain": "#b58fbe",
  "--needle": "#efd9c4",
  "--needle-shade": "#a5788f",
  "--needle-light": "#fffaf2",
  "--font-display": rounded.style.fontFamily,
  "--font-body": rounded.style.fontFamily,
} as CSSProperties;

export default function HabitKnitPage() {
  return (
    <section className={s.root} style={theme} aria-labelledby="knit-row">
      <Tracker />
    </section>
  );
}
