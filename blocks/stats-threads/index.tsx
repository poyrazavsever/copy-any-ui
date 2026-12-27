import { Archivo } from "next/font/google";
import type { CSSProperties } from "react";
import { Board } from "./board";
import s from "./stats-threads.module.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"] });

const theme = {
  "--sec-bg": "#9c2c1d",
  "--sec-fg": "#fff6f2",
  "--sec-muted": "#ffcfc7",
  "--sec-accent": "#ffbe3d",
  "--sec-accent-fg": "#4a1008",
  "--sec-shade": "#5f150a",
  "--sec-brass": "#d79b35",
  "--sec-glint": "#ffeab0",
  "--font-display": archivo.style.fontFamily,
  "--font-body": archivo.style.fontFamily,
} as CSSProperties;

export default function StatsThreadsSection() {
  return (
    <section className={s.root} style={theme} aria-label="Second Bench in numbers">
      <Board />
    </section>
  );
}
