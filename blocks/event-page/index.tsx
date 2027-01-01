import { Parkinsans } from "next/font/google";
import type { CSSProperties } from "react";
import { Evening } from "./evening";
import s from "./event-page.module.css";

const face = Parkinsans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#1d7a38",
  "--sec-fg": "#ffffff",
  "--sec-muted": "#dcf2d9",
  "--sec-deep": "#125a27",
  "--sec-free": "#b9ec8f",
  "--sec-cloth": "#ffffff",
  "--sec-ink": "#12401f",
  "--sec-ink-muted": "#4a6a52",
  "--sec-line": "#cfdfd1",
  "--sec-accent": "#c8102e",
  "--sec-accent-fg": "#ffffff",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function EventPagePage() {
  return (
    <div className={s.root} style={theme}>
      <Evening />
    </div>
  );
}
