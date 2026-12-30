import { Rubik, Rubik_Mono_One } from "next/font/google";
import type { CSSProperties } from "react";
import { DayBoard } from "./day-board";
import s from "./menu-day-board.module.css";

const rubik = Rubik({ subsets: ["latin"] });
const mono = Rubik_Mono_One({ subsets: ["latin"], weight: "400" });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#0d3b2c",
  "--sec-muted": "#476458",
  "--sec-accent": "#d5341a",
  "--sec-accent-fg": "#ffffff",
  "--sec-sky": "#a6daf7",
  "--sec-leaf": "#2f9e58",
  "--sec-yolk": "#ffc62e",
  "--font-display": mono.style.fontFamily,
  "--font-body": rubik.style.fontFamily,
} as CSSProperties;

export default function MenuDayBoardSection() {
  return (
    <section className={s.root} style={theme} aria-label="Lunch menu">
      <DayBoard />
    </section>
  );
}
