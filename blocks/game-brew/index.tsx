import { Albert_Sans, Elsie } from "next/font/google";
import type { CSSProperties } from "react";
import { Game } from "./game";
import s from "./game-brew.module.css";

const elsie = Elsie({ subsets: ["latin"], weight: ["400", "900"] });
const albert = Albert_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#0a2832",
  "--sec-deep": "#061b23",
  "--sec-raise": "#133b46",
  "--sec-line": "#2b5660",
  "--sec-fg": "#f3ecdf",
  "--sec-muted": "#a3c0c2",
  "--sec-accent": "#f0a678",
  "--sec-accent-fg": "#2b120a",
  "--sec-copper": "#b9683f",
  "--sec-wild": "#b8f02c",
  "--sec-bloom": "#e62fc8",
  "--sec-ember": "#ffab1a",
  "--sec-water": "#2c5a62",
  "--sec-flame": "#ff9a4a",
  "--font-display": elsie.style.fontFamily,
  "--font-body": albert.style.fontFamily,
} as CSSProperties;

export default function GameBrewSection() {
  return (
    <section className={s.root} style={theme} aria-label="The still room">
      <Game />
    </section>
  );
}
