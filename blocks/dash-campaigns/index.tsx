import { Libre_Franklin } from "next/font/google";
import type { CSSProperties } from "react";
import { Board } from "./board";
import s from "./dash-campaigns.module.css";

const sans = Libre_Franklin({ subsets: ["latin", "latin-ext"] });

const theme = {
  "--sec-bg": "#f7fafd",
  "--sec-fg": "#16204a",
  "--sec-muted": "#56608a",
  "--sec-accent": "#ff6250",
  "--sec-accent-fg": "#16204a",
  "--sec-accent-text": "#c0301b",
  "--sec-ink": "#26378a",
  "--sec-ink-light": "#4257b8",
  "--sec-line": "#d5ddec",
  "--sec-tint": "#e9eff8",
  "--sec-panel": "#ffffff",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashCampaignsPage() {
  return (
    <main className={s.root} style={theme}>
      <Board />
    </main>
  );
}
