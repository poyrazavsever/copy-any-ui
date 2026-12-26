import { Karla, Literata } from "next/font/google";
import type { CSSProperties } from "react";
import { Dialogue } from "./dialogue";
import s from "./game-dialogue.module.css";

const serif = Literata({ subsets: ["latin"], axes: ["opsz"] });
const sans = Karla({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#1b0e20",
  "--sec-fg": "#ffeedb",
  "--sec-muted": "#c3a9bd",
  "--sec-accent": "#f3b34c",
  "--sec-accent-fg": "#2a1230",
  "--sec-raised": "#2c1932",
  "--sec-line": "#4b3050",
  "--sec-light": "#fff4df",
  "--sec-cloth": "#ffcc90",
  "--sec-cloth-edge": "#e39a66",
  "--sec-dawn": "#ffb9a4",
  "--sec-teal": "#6fd3c8",
  "--sec-plum": "#eb9ad6",
  "--font-display": serif.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function GameDialogueSection() {
  return (
    <section className={s.root} style={theme} aria-label="A scene at the ferry">
      <Dialogue />
    </section>
  );
}
