import { Wix_Madefor_Display } from "next/font/google";
import type { CSSProperties } from "react";
import { Settings } from "./settings";
import s from "./team-settings.module.css";

const face = Wix_Madefor_Display({ subsets: ["latin", "latin-ext"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#26272c",
  "--sec-muted": "#63656e",
  "--sec-line": "#e3e4e8",
  "--sec-soft": "#f4f4f6",
  "--sec-accent": "#4a38f0",
  "--sec-accent-fg": "#ffffff",
  "--sec-error": "#b4232a",
  "--sec-error-soft": "#fdeeee",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function TeamSettingsPage() {
  return (
    <div className={s.root} style={theme}>
      <Settings />
    </div>
  );
}
