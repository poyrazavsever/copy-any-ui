import { Commissioner } from "next/font/google";
import type { CSSProperties } from "react";
import { Game } from "./game";
import s from "./game-morris.module.css";

const commissioner = Commissioner({ subsets: ["latin"], axes: ["FLAR", "VOLM"] });

const theme = {
  "--sec-bg": "#4d6430",
  "--sec-fg": "#f4f1dc",
  "--sec-muted": "#d9dfbd",
  "--sec-accent": "#ff9a84",
  "--sec-accent-fg": "#3c1510",
  "--sec-deep": "#3d5123",
  "--sec-shade": "#1e2b0d",
  "--sec-inlay": "#e3e6c4",
  "--sec-glow": "#fff3ae",
  "--sec-card": "#f4f1dc",
  "--sec-card-fg": "#2b3a17",
  "--font-display": commissioner.style.fontFamily,
  "--font-body": commissioner.style.fontFamily,
} as CSSProperties;

export default function GameMorrisSection() {
  return (
    <section className={s.root} style={theme} aria-label="Nine men's morris">
      <Game />
    </section>
  );
}
