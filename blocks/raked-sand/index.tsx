import { Mulish } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./raked-sand.module.css";
import { Sand } from "./sand";

const sans = Mulish({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#e6d5d6",
  "--sec-light": "#fbf1ef",
  "--sec-shade": "#7d6670",
  "--sec-stone": "#4b4c55",
  "--sec-fg": "#26361f",
  "--sec-muted": "#3f4f37",
  "--sec-accent": "#2a2b31",
  "--sec-accent-fg": "#f7efee",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function RakedSandPage() {
  return (
    <main className={s.root} style={theme} id="top">
      <Sand />
    </main>
  );
}
