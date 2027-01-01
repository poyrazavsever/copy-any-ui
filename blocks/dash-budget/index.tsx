import { Mulish } from "next/font/google";
import type { CSSProperties } from "react";
import { Budget } from "./budget";
import s from "./dash-budget.module.css";

const sans = Mulish({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#15324a",
  "--sec-muted": "#516a7e",
  "--sec-accent": "#c93a22",
  "--sec-accent-fg": "#ffffff",
  "--sec-sky": "#d9edfb",
  "--sec-spent": "#8ecaf3",
  "--sec-line": "#d3dfe8",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashBudgetPage() {
  return (
    <main className={s.root} style={theme}>
      <Budget />
    </main>
  );
}
