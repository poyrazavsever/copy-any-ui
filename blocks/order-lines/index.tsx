import { Sofia_Sans_Condensed, Sofia_Sans_Extra_Condensed } from "next/font/google";
import type { CSSProperties } from "react";
import { Board } from "./board";
import s from "./order-lines.module.css";

const display = Sofia_Sans_Extra_Condensed({ subsets: ["latin"] });
const body = Sofia_Sans_Condensed({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#eef3fb",
  "--sec-fg": "#0d1b45",
  "--sec-muted": "#4f6190",
  "--sec-line": "#c3d2ec",
  "--sec-faint": "#dbe5f5",
  "--sec-other": "#a5c1ee",
  "--sec-accent": "#ff5314",
  "--sec-accent-text": "#c23a06",
  "--sec-accent-fg": "#0d1b45",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function OrderLinesPage() {
  return (
    <section className={s.root} style={theme} aria-labelledby="order-lines-title">
      <Board />
    </section>
  );
}
