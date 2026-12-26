import { Public_Sans, Zilla_Slab } from "next/font/google";
import type { CSSProperties } from "react";
import { Board } from "./board";
import s from "./dash-loom.module.css";

const sans = Public_Sans({ subsets: ["latin"] });
const slab = Zilla_Slab({ subsets: ["latin"], weight: ["500", "600"] });

const theme = {
  "--sec-bg": "#e8edef",
  "--sec-fg": "#15251d",
  "--sec-muted": "#4d5d57",
  "--sec-accent": "#15251d",
  "--sec-accent-fg": "#f7faf9",
  "--sec-card": "#f7f9fa",
  "--sec-line": "#cbd5d7",
  "--sec-warp": "#f4f7f7",
  "--yarn-1": "#c1432b",
  "--yarn-2": "#efa723",
  "--yarn-3": "#246847",
  "--yarn-4": "#64afe0",
  "--yarn-5": "#722f63",
  "--font-display": slab.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashLoomPage() {
  return (
    <main className={s.root} style={theme}>
      <Board />
    </main>
  );
}
