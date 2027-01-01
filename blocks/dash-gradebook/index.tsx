import { Atkinson_Hyperlegible_Next } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-gradebook.module.css";
import { Gradebook } from "./gradebook";

const sans = Atkinson_Hyperlegible_Next({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#fdfdfc",
  "--sec-fg": "#15204a",
  "--sec-muted": "#565f80",
  "--sec-accent": "#1f45e0",
  "--sec-accent-fg": "#ffffff",
  "--sec-line": "#dde1ec",
  "--sec-tint": "#edf1fe",
  "--sec-apricot": "#ffe5d2",
  "--sec-apricot-deep": "#f5935a",
  "--sec-alert": "#9c3f0c",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashGradebookPage() {
  return (
    <main className={s.root} style={theme}>
      <Gradebook />
    </main>
  );
}
