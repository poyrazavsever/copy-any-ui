import { Atkinson_Hyperlegible_Next } from "next/font/google";
import type { CSSProperties } from "react";
import { Board } from "./board";
import s from "./dash-kitchen.module.css";

const atkinson = Atkinson_Hyperlegible_Next({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ccd9e5",
  "--sec-fg": "#13202e",
  "--sec-muted": "#43556a",
  "--sec-accent": "#ffb000",
  "--sec-accent-fg": "#2a1a00",
  "--sec-late": "#cf2618",
  "--sec-late-fg": "#ffffff",
  "--sec-paper": "#ffffff",
  "--sec-lane": "#bccbd9",
  "--sec-line": "#a5b7c8",
  "--sec-steel": "#8296aa",
  "--sec-steel-dark": "#54687d",
  "--sec-steel-light": "#eef4f9",
  "--font-display": atkinson.style.fontFamily,
  "--font-body": atkinson.style.fontFamily,
} as CSSProperties;

export default function DashKitchenSection() {
  return (
    <section className={s.root} style={theme} aria-label="Kitchen screen, Pinder Street Kitchen">
      <Board />
    </section>
  );
}
