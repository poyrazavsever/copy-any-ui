import { Figtree } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-leave.module.css";
import { Planner } from "./planner";

const sans = Figtree({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#edf3fb",
  "--sec-fg": "#101f47",
  "--sec-muted": "#4e5d82",
  "--sec-accent": "#2b5fe3",
  "--sec-accent-fg": "#ffffff",
  "--sec-panel": "#ffffff",
  "--sec-line": "#d3deee",
  "--sec-off": "#dfe8f4",
  "--sec-holiday": "#2b5fe3",
  "--sec-holiday-fg": "#ffffff",
  "--sec-sick": "#ff9f88",
  "--sec-training": "#6ed2bc",
  "--sec-parental": "#ffcd57",
  "--sec-alert": "#a62c12",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashLeavePage() {
  return (
    <main className={s.root} style={theme}>
      <Planner />
    </main>
  );
}
