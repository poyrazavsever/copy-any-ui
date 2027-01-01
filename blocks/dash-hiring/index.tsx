import { Onest } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-hiring.module.css";
import { Hiring } from "./hiring";

const sans = Onest({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#e9e7ee",
  "--sec-fg": "#3a1636",
  "--sec-muted": "#6a5069",
  "--sec-accent": "#6ff0bb",
  "--sec-accent-fg": "#33102f",
  "--sec-panel": "#ffffff",
  "--sec-line": "#cfc9d8",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashHiringPage() {
  return (
    <main className={s.root} style={theme}>
      <Hiring />
    </main>
  );
}
