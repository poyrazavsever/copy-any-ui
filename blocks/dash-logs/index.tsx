import { Spline_Sans, Spline_Sans_Mono } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-logs.module.css";
import { Log } from "./log";

const sans = Spline_Sans({ subsets: ["latin"] });
const mono = Spline_Sans_Mono({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#212c38",
  "--sec-fg": "#eef3f6",
  "--sec-muted": "#a9b9c6",
  "--sec-accent": "#ffcf5c",
  "--sec-accent-fg": "#26303b",
  "--sec-bad": "#ff8b80",
  "--sec-raised": "#2b3846",
  "--sec-line": "#3e4d5c",
  "--sec-rest": "#4c5d6d",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
  "--font-line": mono.style.fontFamily,
} as CSSProperties;

export default function DashLogsPage() {
  return (
    <main className={s.root} style={theme}>
      <Log />
    </main>
  );
}
