import { Onest } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-survey.module.css";
import { Report } from "./report";

const sans = Onest({ subsets: ["latin", "latin-ext"] });

const theme = {
  "--sec-bg": "#eeebf8",
  "--sec-fg": "#2a1a59",
  "--sec-muted": "#62568a",
  "--sec-accent": "#c8f03c",
  "--sec-accent-fg": "#2a1a59",
  "--sec-violet": "#452a94",
  "--sec-violet-soft": "#9684d1",
  "--sec-middle": "#cfc8e6",
  "--sec-lime-soft": "#dcf28a",
  "--sec-lime": "#b4de1c",
  "--sec-deep": "#2f1c69",
  "--sec-line": "#d3ccea",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashSurveyPage() {
  return (
    <main className={s.root} style={theme}>
      <Report />
    </main>
  );
}
