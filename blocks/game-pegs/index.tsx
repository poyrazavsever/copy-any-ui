import { Bagel_Fat_One, Nunito } from "next/font/google";
import type { CSSProperties } from "react";
import { Game } from "./game";
import s from "./game-pegs.module.css";

const bagel = Bagel_Fat_One({ subsets: ["latin"], weight: "400" });
const nunito = Nunito({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ff4d9e",
  "--sec-fg": "#360634",
  "--sec-muted": "#360634",
  "--sec-accent": "#360634",
  "--sec-accent-fg": "#fff3f9",
  "--sec-soft": "#ff7cb8",
  "--sec-shade": "#c4186b",
  "--sec-lacquer": "#4d0d4b",
  "--sec-lacquer-light": "#8a2a80",
  "--sec-lacquer-deep": "#27032a",
  "--sec-glow": "#ffe9f4",
  "--font-display": bagel.style.fontFamily,
  "--font-body": nunito.style.fontFamily,
} as CSSProperties;

export default function GamePegsSection() {
  return (
    <section className={s.root} style={theme} aria-label="Peg solitaire">
      <Game />
    </section>
  );
}
