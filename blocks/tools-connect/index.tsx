import { SUSE } from "next/font/google";
import type { CSSProperties } from "react";
import { Connect } from "./connect";
import s from "./tools-connect.module.css";

const suse = SUSE({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#e6e4ee",
  "--sec-fg": "#35193f",
  "--sec-muted": "#65506e",
  "--sec-tile": "#ffffff",
  "--sec-quiet-line": "#b9b2c8",
  "--sec-panel": "#35193f",
  "--sec-panel-fg": "#ffffff",
  "--sec-panel-muted": "#d6c8dd",
  "--sec-panel-line": "#573a62",
  "--sec-accent": "#f6ae2d",
  "--sec-accent-deep": "#c98209",
  "--sec-accent-fg": "#35193f",
  "--sec-back": "#0f9488",
  "--sec-back-deep": "#0a6a62",
  "--sec-back-light": "#5bd6c8",
  "--font-display": suse.style.fontFamily,
  "--font-body": suse.style.fontFamily,
} as CSSProperties;

export default function ToolsConnectPage() {
  return (
    <main className={s.root} style={theme}>
      <Connect />
    </main>
  );
}
