import { Kumbh_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Board } from "./board";
import s from "./dash-solar.module.css";

const kumbh = Kumbh_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#e3ddf7",
  "--sec-fg": "#24123f",
  "--sec-muted": "#5f4f80",
  "--sec-accent": "#ffc91f",
  "--sec-accent-fg": "#2b1650",
  "--sec-line": "#c9bfe9",
  "--sec-soft": "#d6cdf2",
  "--sec-dial": "#fffbf2",
  "--sec-shadow": "#3a1a78",
  "--sec-battery": "#7a4fdc",
  "--sec-grid": "#a79bc9",
  "--font-display": kumbh.style.fontFamily,
  "--font-body": kumbh.style.fontFamily,
} as CSSProperties;

export default function DashSolarSection() {
  return (
    <section className={s.root} style={theme} aria-label="Quince House, solar power">
      <Board />
    </section>
  );
}
