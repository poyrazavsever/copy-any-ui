import { Alfa_Slab_One, Zilla_Slab } from "next/font/google";
import type { CSSProperties } from "react";
import { Game } from "./game";
import s from "./game-ladder.module.css";

const alfa = Alfa_Slab_One({ subsets: ["latin"], weight: "400" });
const zilla = Zilla_Slab({ subsets: ["latin"], weight: ["500", "700"] });

const theme = {
  "--sec-bg": "#55cc4b",
  "--sec-fg": "#0b3a1d",
  "--sec-fg-low": "#041f0e",
  "--sec-muted": "#0b4a22",
  "--sec-accent": "#d4145a",
  "--sec-accent-fg": "#ffffff",
  "--sec-shade": "#3daf3b",
  "--sec-key": "#7bdc6f",
  "--sec-wood": "#fff8ea",
  "--sec-wood-low": "#e5d6b8",
  "--sec-tile": "#ffffff",
  "--sec-tile-low": "#c9d6cc",
  "--sec-accent-low": "#8f0a3b",
  "--sec-cat": "#14301f",
  "--font-display": alfa.style.fontFamily,
  "--font-body": zilla.style.fontFamily,
} as CSSProperties;

export default function GameLadderSection() {
  return (
    <section className={s.root} style={theme} aria-label="Word ladder">
      <Game />
    </section>
  );
}
