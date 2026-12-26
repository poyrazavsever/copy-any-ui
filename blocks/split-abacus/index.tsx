import { M_PLUS_Rounded_1c } from "next/font/google";
import type { CSSProperties } from "react";
import { Split } from "./split";
import s from "./split-abacus.module.css";

const rounded = M_PLUS_Rounded_1c({ subsets: ["latin"], weight: ["500", "700", "800", "900"] });

const theme = {
  "--sec-bg": "#96093f",
  "--sec-fg": "#ffffff",
  "--sec-muted": "#ffc9d9",
  "--sec-accent": "#fff0d9",
  "--sec-accent-fg": "#5c0326",
  "--sec-deep": "#7a0432",
  "--sec-pit": "#650229",
  "--sec-shade": "#3a0015",
  "--sec-line": "#b83a66",
  "--sec-rod": "#e7b9a4",
  "--sec-bead-1": "#ffb81f",
  "--sec-bead-2": "#23c2a3",
  "--sec-bead-3": "#4d9bff",
  "--sec-bead-4": "#ff7a50",
  "--sec-bead-5": "#c79bff",
  "--font-display": rounded.style.fontFamily,
  "--font-body": rounded.style.fontFamily,
} as CSSProperties;

export default function SplitAbacusPage() {
  return (
    <section className={s.root} style={theme} aria-label="Split the bill">
      <Split />
    </section>
  );
}
