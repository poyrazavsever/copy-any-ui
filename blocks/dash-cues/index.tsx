import { Sofia_Sans_Semi_Condensed } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-cues.module.css";
import { Desk } from "./desk";

const sans = Sofia_Sans_Semi_Condensed({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#1f1723",
  "--sec-fg": "#f6eff3",
  "--sec-muted": "#b3a3b6",
  "--sec-accent": "#f6eff3",
  "--sec-accent-fg": "#241a29",
  "--sec-raised": "#2c2232",
  "--sec-line": "#43364a",
  // One colour per department, and the four lamps in the drawing.
  "--amber": "#ffb443",
  "--cyan": "#4cc9f5",
  "--lime": "#b8e84e",
  "--rose": "#ff7a9e",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashCuesPage() {
  return (
    <main className={s.root} style={theme}>
      <Desk />
    </main>
  );
}
