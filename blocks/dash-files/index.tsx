import { Wix_Madefor_Display, Wix_Madefor_Text } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-files.module.css";
import { Drive } from "./drive";

const display = Wix_Madefor_Display({ subsets: ["latin"] });
const text = Wix_Madefor_Text({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#e9efeb",
  "--sec-fg": "#12271f",
  "--sec-muted": "#50635a",
  "--sec-accent": "#1d4bdb",
  "--sec-accent-fg": "#ffffff",
  "--sec-panel": "#fbfdfb",
  "--sec-line": "#d3ddd7",
  "--sec-folder": "#ffc83a",
  "--sec-folder-back": "#dd9f12",
  "--sec-film": "#12271f",
  "--sec-pictures": "#1d4bdb",
  "--sec-layouts": "#6d9c89",
  "--sec-papers": "#aac3b6",
  "--font-display": display.style.fontFamily,
  "--font-body": text.style.fontFamily,
} as CSSProperties;

export default function DashFilesPage() {
  return (
    <main className={s.root} style={theme}>
      <Drive />
    </main>
  );
}
