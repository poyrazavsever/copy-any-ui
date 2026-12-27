import { Encode_Sans_Expanded, Encode_Sans_Semi_Expanded } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./glass-breath.module.css";
import { Studio } from "./studio";

const display = Encode_Sans_Expanded({ subsets: ["latin"], weight: ["200"] });
const body = Encode_Sans_Semi_Expanded({ subsets: ["latin"], weight: ["400", "500"] });

const theme = {
  "--hero-bg": "#06262b",
  "--hero-bg-light": "#0d3a41",
  "--hero-bg-deep": "#031a1e",
  "--hero-fg": "#e6efec",
  "--hero-muted": "#a3bcbb",
  "--hero-line": "#2c555b",
  "--hero-accent": "#ff8a3c",
  "--hero-accent-fg": "#2a1003",
  "--hero-rose": "#c9808a",
  "--hero-green": "#2f8a63",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function GlassBreathPage() {
  return (
    <main className={s.root} style={theme}>
      <header className={s.header}>
        <a href="#top" className={s.brand}>
          Sivell
        </a>
        <nav aria-label="Main">
          <a href="#lamps">Lamps</a>
          <a href="#workshop">Workshop</a>
        </nav>
      </header>
      <Studio />
    </main>
  );
}
