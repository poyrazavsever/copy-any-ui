import { Public_Sans, Source_Serif_4 } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-transcript.module.css";
import { Editor } from "./editor";

const serif = Source_Serif_4({ subsets: ["latin"] });
const sans = Public_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#2f1633",
  "--sec-muted": "#6f5a73",
  "--sec-accent": "#2f1633",
  "--sec-accent-fg": "#ffffff",
  "--sec-line": "#e2d9e4",
  "--sec-first": "#b2451c",
  "--sec-second": "#08736f",
  "--sec-mark": "#f3e6a4",
  "--font-display": serif.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashTranscriptPage() {
  return (
    <main className={s.root} style={theme}>
      <Editor />
    </main>
  );
}
