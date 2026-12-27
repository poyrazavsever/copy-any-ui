import { Zen_Maru_Gothic } from "next/font/google";
import type { CSSProperties } from "react";
import { Maker } from "./maker";
import s from "./music-box.module.css";

const maru = Zen_Maru_Gothic({ subsets: ["latin"], weight: ["400", "500", "700"] });

const theme = {
  "--sec-bg": "#ffe9a3",
  "--sec-fg": "#4d0c22",
  "--sec-muted": "#7a3c42",
  "--sec-accent": "#4d0c22",
  "--sec-accent-fg": "#fff6d8",
  "--sec-line": "#e3c26c",
  "--sec-soft": "#ffdc7a",
  "--sec-field": "#fff5d2",
  // Colours of the machine that are not part of a gradient.
  "--dimple": "#b56670",
  "--cast": "#8d3a48",
  "--steel": "#36547f",
  "--steel-light": "#cfe0f1",
  "--font-display": maru.style.fontFamily,
  "--font-body": maru.style.fontFamily,
} as CSSProperties;

export default function MusicBoxPage() {
  return (
    <section className={s.root} style={theme} aria-label="Make a music box tune">
      <Maker />
    </section>
  );
}
