import { Libre_Franklin, Literata } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-docs.module.css";
import { Editor } from "./editor";

const text = Literata({ subsets: ["latin", "latin-ext"] });
const tool = Libre_Franklin({ subsets: ["latin", "latin-ext"] });

const theme = {
  "--sec-bg": "#e5ece8",
  "--sec-fg": "#1c2b27",
  "--sec-muted": "#50625c",
  "--sec-accent": "#17493d",
  "--sec-accent-fg": "#ffffff",
  "--sec-page": "#ffffff",
  "--sec-line": "#c6d3cc",
  "--sec-marker": "#ffe14a",
  "--sec-marker-light": "#fff3b0",
  "--sec-note": "#edf3f0",
  "--font-display": text.style.fontFamily,
  "--font-body": tool.style.fontFamily,
} as CSSProperties;

export default function DashDocsPage() {
  return (
    <main className={s.root} style={theme}>
      <Editor />
    </main>
  );
}
