import { Red_Hat_Display, Red_Hat_Text } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-stockroom.module.css";
import { Room } from "./room";

const display = Red_Hat_Display({ subsets: ["latin"] });
const text = Red_Hat_Text({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#eff4ef",
  "--sec-fg": "#10332a",
  "--sec-muted": "#4b655c",
  "--sec-accent": "#ffd91a",
  "--sec-accent-fg": "#10332a",
  "--sec-floor": "#ffffff",
  "--sec-line": "#cbd8cf",
  "--sec-pine": "#10382d",
  "--sec-pine-fg": "#f1f6f1",
  "--sec-pine-muted": "#b4cabf",
  "--sec-pine-line": "#39594e",
  "--font-display": display.style.fontFamily,
  "--font-body": text.style.fontFamily,
} as CSSProperties;

export default function DashStockroomPage() {
  return (
    <main className={s.root} style={theme}>
      <Room />
    </main>
  );
}
