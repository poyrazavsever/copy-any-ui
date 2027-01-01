import { Instrument_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-proofs.module.css";
import { Room } from "./room";

const sans = Instrument_Sans({ subsets: ["latin", "latin-ext"] });

const theme = {
  "--sec-bg": "#141414",
  "--sec-fg": "#f4f4f4",
  "--sec-muted": "#a8a8a8",
  "--sec-accent": "#42e07a",
  "--sec-accent-fg": "#0d1f13",
  "--sec-raised": "#222222",
  "--sec-line": "#3a3a3a",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashProofsPage() {
  return (
    <main className={s.root} style={theme}>
      <Room />
    </main>
  );
}
