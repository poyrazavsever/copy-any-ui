import { Figtree, Hepta_Slab } from "next/font/google";
import type { CSSProperties } from "react";
import { Game } from "./game";
import s from "./game-chest.module.css";

const hepta = Hepta_Slab({ subsets: ["latin"] });
const figtree = Figtree({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#cbe39c",
  "--sec-light": "#f4fbdc",
  "--sec-fg": "#12382d",
  "--sec-muted": "#37594a",
  "--sec-line": "#a5c376",
  "--sec-accent": "#f46a4e",
  "--sec-accent-fg": "#12291f",
  "--sec-birch": "#f3dcae",
  "--sec-sea": "#17a79d",
  "--sec-coral": "#ef5d43",
  "--sec-night": "#173a30",
  "--sec-grain": "#8a5a26",
  "--font-display": hepta.style.fontFamily,
  "--font-body": figtree.style.fontFamily,
} as CSSProperties;

export default function GameChestSection() {
  return (
    <section className={s.root} style={theme} aria-label="Daily puzzle box">
      <Game />
    </section>
  );
}
