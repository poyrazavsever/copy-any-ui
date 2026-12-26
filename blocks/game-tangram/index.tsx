import { M_PLUS_Rounded_1c } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./game-tangram.module.css";
import { Table } from "./table";

const round = M_PLUS_Rounded_1c({ subsets: ["latin"], weight: ["500", "700", "900"] });

const theme = {
  "--sec-bg": "#0b6161",
  "--sec-bg-light": "#127472",
  "--sec-bg-deep": "#084c4f",
  "--sec-hole": "#063c42",
  "--sec-fg": "#fff6e6",
  "--sec-muted": "#bfe0da",
  "--sec-accent": "#fff1dc",
  "--sec-accent-fg": "#07393d",
  "--font-display": round.style.fontFamily,
  "--font-body": round.style.fontFamily,
} as CSSProperties;

export default function GameTangramPage() {
  return (
    <section className={s.root} style={theme} aria-labelledby="game-tangram-title">
      <Table />
    </section>
  );
}
