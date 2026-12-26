import { Archivo } from "next/font/google";
import type { CSSProperties } from "react";
import { Game } from "./game";
import s from "./game-mancala.module.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"] });

const theme = {
  "--sec-bg": "#1f3ed6",
  "--sec-fg": "#fbf7ee",
  "--sec-muted": "#cdd6ff",
  "--sec-accent": "#ffc65c",
  "--sec-accent-fg": "#111f66",
  "--sec-deep": "#1730b0",
  "--sec-shade": "#0a1557",
  "--sec-wood": "#ecd9b6",
  "--sec-wood-deep": "#c9ab7d",
  "--sec-glass-1": "#52c7a4",
  "--sec-glass-2": "#3f93dd",
  "--sec-glass-3": "#f09330",
  "--sec-glass-4": "#e85468",
  "--font-display": archivo.style.fontFamily,
  "--font-body": archivo.style.fontFamily,
} as CSSProperties;

export default function GameMancalaSection() {
  return (
    <section className={s.root} style={theme} aria-label="Mancala">
      <Game />
    </section>
  );
}
