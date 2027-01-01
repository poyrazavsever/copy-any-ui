import { Familjen_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-posts.module.css";
import { Planner } from "./planner";

const sans = Familjen_Grotesk({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#e9f0f4",
  "--sec-fg": "#0c3b47",
  "--sec-muted": "#45656f",
  "--sec-accent": "#d33a20",
  "--sec-accent-fg": "#ffffff",
  "--sec-panel": "#ffffff",
  "--sec-line": "#cad8df",
  "--sec-quiet": "#dce7ed",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashPostsPage() {
  return (
    <main className={s.root} style={theme}>
      <Planner />
    </main>
  );
}
