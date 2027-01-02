import { Geologica } from "next/font/google";
import type { CSSProperties } from "react";
import { Feature } from "./feature";
import s from "./feature-switch.module.css";

const geologica = Geologica({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#e5e3dd",
  "--sec-fg": "#131d47",
  "--sec-muted": "#4b526c",
  "--sec-line": "#c4c2bd",
  "--sec-panel": "#1c3fc4",
  "--sec-panel-deep": "#1632a0",
  "--sec-panel-fg": "#ffffff",
  "--sec-panel-muted": "#d3dcff",
  "--sec-sheet-line": "#dde2f3",
  "--sec-accent": "#ffe07a",
  "--sec-accent-fg": "#131d47",
  "--font-display": geologica.style.fontFamily,
  "--font-body": geologica.style.fontFamily,
} as CSSProperties;

export default function FeatureSwitchPage() {
  return (
    <main className={s.root} style={theme}>
      <Feature />
    </main>
  );
}
