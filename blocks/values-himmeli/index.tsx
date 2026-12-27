import { Afacad_Flux } from "next/font/google";
import type { CSSProperties } from "react";
import { Himmeli } from "./himmeli";
import { linesOf, makeMobile } from "./mobile";
import s from "./values-himmeli.module.css";
import { draw } from "./view";

const afacad = Afacad_Flux({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#b5daf1",
  "--sec-fg": "#10264a",
  "--sec-muted": "#29466f",
  "--sec-accent": "#b0102a",
  "--sec-accent-fg": "#ffffff",
  "--sec-high": "#d3ebf9",
  "--sec-straw": "#f0d48c",
  "--sec-straw-deep": "#b07f34",
  "--sec-glow": "#fff0b8",
  "--sec-shade": "#1f5c91",
  "--sec-beam": "#fff6cf",
  "--font-display": afacad.style.fontFamily,
  "--font-body": afacad.style.fontFamily,
} as CSSProperties;

const FIRST = 0;

export default function ValuesHimmeliSection() {
  const still = draw(linesOf(makeMobile(FIRST).states), FIRST);
  return (
    <section className={s.root} style={theme} aria-label="Our values">
      <Himmeli still={still} first={FIRST} />
    </section>
  );
}
