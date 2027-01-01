import { Rethink_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Course } from "./course";
import s from "./dash-course.module.css";

const sans = Rethink_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#fbf9fc",
  "--sec-fg": "#331436",
  "--sec-muted": "#6f5a73",
  "--sec-accent": "#ffad14",
  "--sec-accent-fg": "#331436",
  "--sec-deep": "#3a173e",
  "--sec-deep-fg": "#fdf3e4",
  "--sec-deep-muted": "#cdb3cf",
  "--sec-deep-line": "#6c4470",
  "--sec-line": "#e6dde9",
  "--sec-right": "#1f6b4c",
  "--sec-wrong": "#b0302a",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashCoursePage() {
  return (
    <main className={s.root} style={theme}>
      <Course />
    </main>
  );
}
