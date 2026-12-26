import { Lexend } from "next/font/google";
import type { CSSProperties } from "react";
import { Board } from "./board";
import s from "./dash-bees.module.css";

const lexend = Lexend({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#dde4ea",
  "--sec-fg": "#2c1531",
  "--sec-muted": "#5b4a63",
  "--sec-accent": "#2c1531",
  "--sec-accent-fg": "#ffffff",
  "--sec-panel": "#f4f7f9",
  "--sec-line": "#b4bfca",
  "--sec-wax": "#e9e6e2",
  "--sec-honey": "#ffb321",
  "--sec-honey-deep": "#b35a05",
  "--sec-brood": "#2a50d8",
  "--sec-pollen": "#ea6f92",
  "--font-display": lexend.style.fontFamily,
  "--font-body": lexend.style.fontFamily,
} as CSSProperties;

export default function DashBeesSection() {
  return (
    <section className={s.root} style={theme} aria-label="Apiary">
      <Board />
    </section>
  );
}
