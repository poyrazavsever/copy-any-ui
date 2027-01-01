import { Rethink_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./phone-plans.module.css";
import { Site } from "./site";

const face = Rethink_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#06301f",
  "--sec-muted": "#48645a",
  "--sec-line": "#d3dfd9",
  "--sec-accent": "#ff4fa0",
  "--sec-accent-soft": "#ffe3f0",
  "--sec-accent-fg": "#06301f",
  "--sec-deep": "#06301f",
  "--sec-deep-fg": "#ffffff",
  "--sec-deep-muted": "#b5cfc3",
  "--sec-error": "#b3201f",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function PhonePlansPage() {
  return (
    <div className={s.root} style={theme}>
      <Site />
    </div>
  );
}
