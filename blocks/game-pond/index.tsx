import { Chango, Gantari } from "next/font/google";
import type { CSSProperties } from "react";
import { Game } from "./game";
import s from "./game-pond.module.css";

const chango = Chango({ subsets: ["latin"], weight: "400" });
const gantari = Gantari({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#cbb9f8",
  "--sec-fg": "#2b1259",
  "--sec-muted": "#4a3380",
  "--sec-accent": "#ff7f1f",
  "--sec-accent-fg": "#2b1259",
  "--sec-soft": "#dfd3fd",
  "--pond-water": "#23cfc9",
  "--pond-deep": "#0fa9b6",
  "--pond-shade": "#8d80cf",
  "--pond-white": "#fffdfa",
  "--pond-wood": "#eebc7e",
  "--pond-steel": "#dfe6f2",
  "--pond-lemon": "#ffd42e",
  "--pond-cobalt": "#2c49e0",
  "--pond-raspberry": "#f2306f",
  "--font-display": chango.style.fontFamily,
  "--font-body": gantari.style.fontFamily,
} as CSSProperties;

export default function GamePondSection() {
  return (
    <section style={theme} className={s.root} aria-label="Pond life, a fishing game">
      <Game />
    </section>
  );
}
