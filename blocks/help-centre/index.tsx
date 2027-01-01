import { Reddit_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Help } from "./help";
import s from "./help-centre.module.css";

const face = Reddit_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#10201a",
  "--sec-muted": "#54645c",
  "--sec-line": "#d5ddd8",
  "--sec-accent": "#0f7f35",
  "--sec-accent-deep": "#0a6328",
  "--sec-accent-fg": "#ffffff",
  "--sec-mark": "#c9f5b0",
  "--sec-error": "#b3261e",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function HelpCentrePage() {
  return (
    <div className={s.root} style={theme}>
      <Help />
    </div>
  );
}
