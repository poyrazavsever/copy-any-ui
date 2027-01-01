import { Golos_Text } from "next/font/google";
import type { CSSProperties } from "react";
import { Finder } from "./finder";
import s from "./stay-search.module.css";

const golos = Golos_Text({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#12352f",
  "--sec-muted": "#4f6a64",
  "--sec-accent": "#f6b8c1",
  "--sec-accent-fg": "#12352f",
  "--sec-line": "#d9e3df",
  "--sec-deep": "#0c4a43",
  "--sec-deep-fg": "#ffffff",
  "--map-ground": "#edf2ec",
  "--map-hill": "#dbe5dc",
  "--map-wood": "#cfe0d2",
  "--map-tree": "#9fc0aa",
  "--map-lake": "#0f5b53",
  "--map-shoal": "#a5cdc4",
  "--map-road": "#ffffff",
  "--map-road-edge": "#c9d5ce",
  "--font-display": golos.style.fontFamily,
  "--font-body": golos.style.fontFamily,
} as CSSProperties;

export default function StaySearchPage() {
  return (
    <main className={s.root} style={theme}>
      <Finder />
    </main>
  );
}
