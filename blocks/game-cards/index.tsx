import { Bricolage_Grotesque } from "next/font/google";
import type { CSSProperties } from "react";
import { Game } from "./game";
import s from "./game-cards.module.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz", "wdth"] });

const theme = {
  "--sec-bg": "#bba6ff",
  "--sec-fg": "#15163f",
  "--sec-muted": "#2f2b66",
  "--sec-accent": "#15163f",
  "--sec-accent-fg": "#ffffff",
  "--sec-cloth": "#a88ffa",
  "--sec-light": "#d3c6ff",
  "--sec-card": "#ffffff",
  "--sec-you": "#ef4527",
  "--sec-rival": "#15163f",
  "--font-display": bricolage.style.fontFamily,
  "--font-body": bricolage.style.fontFamily,
} as CSSProperties;

export default function GameCardsSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="cards-title">
      <Game />
    </section>
  );
}
