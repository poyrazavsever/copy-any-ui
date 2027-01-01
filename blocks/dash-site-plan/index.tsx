import { Barlow, Barlow_Semi_Condensed } from "next/font/google";
import type { CSSProperties } from "react";
import { Board } from "./board";
import s from "./dash-site-plan.module.css";

const display = Barlow_Semi_Condensed({
  subsets: ["latin"],
  weight: ["500", "600"],
});
const body = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#eef1f5",
  "--sec-fg": "#15202f",
  "--sec-muted": "#54606f",
  "--sec-accent": "#ff6b0f",
  "--sec-accent-fg": "#15202f",
  "--sec-sheet": "#fbfcfd",
  "--sec-line": "#d4dbe3",
  "--sec-link": "#8492a3",
  "--sec-sky": "#dfe6ee",
  "--sec-earth": "#b9c3cf",
  "--sec-late": "#a83a00",
  "--trade-ground": "#15202f",
  "--trade-ground-fg": "#ffffff",
  "--trade-timber": "#e2c193",
  "--trade-timber-fg": "#15202f",
  "--trade-shell": "#4c6a8c",
  "--trade-shell-fg": "#ffffff",
  "--trade-inside": "#b4c9df",
  "--trade-inside-fg": "#15202f",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function DashSitePlanPage() {
  return (
    <main className={s.root} style={theme}>
      <Board />
    </main>
  );
}
