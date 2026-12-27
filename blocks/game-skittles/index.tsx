import { Saira } from "next/font/google";
import type { CSSProperties } from "react";
import { Game } from "./game";
import s from "./game-skittles.module.css";

const saira = Saira({ subsets: ["latin"], axes: ["wdth"] });

const theme = {
  "--sec-bg": "#a5e5e2",
  "--sec-fg": "#14235c",
  "--sec-muted": "#2b4479",
  "--sec-accent": "#ff5e39",
  "--sec-accent-fg": "#14235c",
  "--sec-floor": "#84d3d2",
  "--sec-pin": "#fffdf8",
  "--sec-ball": "#1d3480",
  "--sec-stripe": "#a5e5e2",
  "--sec-wood": "#f4dcb2",
  "--sec-grain": "#dfb273",
  "--sec-field": "#d3f3f0",
  "--font-display": saira.style.fontFamily,
  "--font-body": saira.style.fontFamily,
} as CSSProperties;

export default function GameSkittlesSection() {
  return (
    <section className={s.root} style={theme} aria-label="Nine-pin skittles">
      <Game />
    </section>
  );
}
