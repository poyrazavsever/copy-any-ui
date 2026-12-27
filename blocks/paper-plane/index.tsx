import { Ysabeau_Office } from "next/font/google";
import type { CSSProperties } from "react";
import { Hero } from "./hero";
import s from "./paper-plane.module.css";

const font = Ysabeau_Office({ subsets: ["latin"], weight: ["300", "400", "600"] });

const theme = {
  "--sec-bg": "#ffc59a",
  "--sec-bg-low": "#ffdfc2",
  "--sec-fg": "#40143c",
  "--sec-muted": "#6b3a56",
  "--sec-accent": "#2145d6",
  "--sec-accent-fg": "#ffffff",
  "--sec-cobalt": "#2145d6",
  "--sec-paper": "#ffffff",
  "--sec-dusk": "#8a3f52",
  "--font-display": font.style.fontFamily,
  "--font-body": font.style.fontFamily,
} as CSSProperties;

export default function PaperPlanePage() {
  return (
    <main className={s.root} style={theme} id="top">
      <Hero />
    </main>
  );
}
