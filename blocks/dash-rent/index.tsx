import { Schibsted_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-rent.module.css";
import { Desk } from "./desk";

const sans = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"] });

const theme = {
  "--sec-bg": "#dfe7ed",
  "--sec-fg": "#1f3142",
  "--sec-muted": "#4a5d6e",
  "--sec-accent": "#a34630",
  "--sec-accent-fg": "#ffffff",
  "--sec-panel": "#fbfbf8",
  "--sec-line": "#d5dce1",
  "--sec-slate": "#4c6a84",
  "--sec-slate-deep": "#2b4358",
  "--sec-brick": "#a9523b",
  "--sec-chalk": "#f6f4ee",
  "--sec-glass": "#ffe6b3",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashRentPage() {
  return (
    <main className={s.root} style={theme}>
      <Desk />
    </main>
  );
}
