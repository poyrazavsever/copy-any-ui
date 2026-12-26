import { Familjen_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { Guide } from "./guide";
import s from "./size-guide.module.css";

const familjen = Familjen_Grotesk({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#f7b718",
  "--sec-fg": "#331a0b",
  "--sec-muted": "#5f3f1c",
  "--sec-accent": "#2433c4",
  "--sec-accent-fg": "#ffffff",
  "--sec-paper": "#fdfdfb",
  "--sec-line": "#8d7562",
  "--sec-tape": "#ffce45",
  "--sec-tape-edge": "#d08a06",
  "--sec-brass": "#a8741c",
  "--sec-brass-light": "#f3d58a",
  "--font-display": familjen.style.fontFamily,
  "--font-body": familjen.style.fontFamily,
} as CSSProperties;

export default function SizeGuideSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="size-guide-title">
      <Guide />
    </section>
  );
}
