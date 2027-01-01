import { Hanken_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-front-desk.module.css";
import { Desk } from "./desk";

const sans = Hanken_Grotesk({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#faf8f4",
  "--sec-fg": "#15302f",
  "--sec-muted": "#566866",
  "--sec-accent": "#ffb26b",
  "--sec-accent-fg": "#3a1f05",
  "--sec-panel": "#ffffff",
  "--sec-line": "#e5e1d8",
  "--sec-teal": "#12494a",
  "--sec-teal-deep": "#0a3536",
  "--sec-teal-fg": "#ffffff",
  "--sec-plum": "#7a2f5c",
  "--sec-plum-tint": "#f0dde8",
  "--sec-past": "#e9e6de",
  "--sec-alert": "#9a2c1c",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashFrontDeskPage() {
  return (
    <main className={s.root} style={theme}>
      <Desk />
    </main>
  );
}
