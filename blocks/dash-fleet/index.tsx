import { Red_Hat_Display, Red_Hat_Text } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-fleet.module.css";
import { Fleet } from "./fleet";

const display = Red_Hat_Display({ subsets: ["latin"] });
const text = Red_Hat_Text({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#dbe5ee",
  "--sec-fg": "#12233b",
  "--sec-muted": "#53647b",
  "--sec-accent": "#ff7a1a",
  "--sec-accent-fg": "#12233b",
  "--sec-panel": "#ffffff",
  "--sec-line": "#dde4ec",
  "--sec-late": "#c40d68",
  "--sec-late-fg": "#ffffff",
  "--sec-foot": "#12233b",
  "--sec-foot-fg": "#ffffff",
  "--sec-foot-muted": "#aebcd0",
  "--sec-foot-line": "#34475f",
  "--sec-foot-late": "#ff8cc0",
  "--sec-street": "#ffffff",
  "--sec-water": "#a9cbe6",
  "--sec-park": "#c5dcd3",
  "--sec-house": "#c6d3df",
  "--font-display": display.style.fontFamily,
  "--font-body": text.style.fontFamily,
} as CSSProperties;

export default function DashFleetPage() {
  return (
    <main className={s.root} style={theme}>
      <Fleet />
    </main>
  );
}
