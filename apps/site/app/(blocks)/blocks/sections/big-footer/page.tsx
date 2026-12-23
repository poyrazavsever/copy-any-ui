import { Bowlby_One, Bricolage_Grotesque } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./big-footer.module.css";
import { Blaze } from "./blaze";
import { Cat } from "./cat";

const display = Bowlby_One({ subsets: ["latin"], weight: "400" });
const body = Bricolage_Grotesque({ subsets: ["latin"], weight: ["400", "500", "800"] });

export const metadata = blockMetadata("sections", "big-footer");

const theme = {
  "--sec-bg": "#ff6257",
  "--sec-fg": "#2a0c2e",
  "--sec-muted": "#4a1537",
  "--sec-accent": "#2a0c2e",
  "--sec-accent-fg": "#ff7a6e",
  "--sec-night": "#2a0c2e",
  "--sec-flame": "#ff6257",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const links = ["Our sauces", "Heat guide", "Recipes", "Stockists"];

const Line = ({ text, size, className }: { text: string; size: number; className?: string }) => (
  <svg viewBox={`0 0 1000 ${size * 0.76}`} className={className} aria-hidden="true">
    <text y={size * 0.745} fontSize={size} textLength="1000" lengthAdjust="spacingAndGlyphs">
      {text}
    </text>
  </svg>
);

export default function BigFooterSection() {
  return (
    <footer className={s.root} style={theme}>
      <div className={s.scene}>
        <Blaze />
        <Cat />
      </div>
      <div className={s.info}>
        <nav aria-label="Footer">
          <h2>Look around</h2>
          <ul>
            {links.map((link) => (
              <li key={link}>
                <a href={`#${link.toLowerCase().replaceAll(" ", "-")}`}>{link}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className={s.hello}>
          <h2>Too mild for you?</h2>
          <p>Tell the kitchen. We take it personally.</p>
          <a href="mailto:kitchen@singedcat.example" className={s.button}>
            Dare us
          </a>
        </div>
        <address className={s.place}>
          <strong>Smell it first</strong>
          Unit 9, Furnace Lane
          <br />
          Sheffield, open Fridays
        </address>
      </div>
      <p className={s.word}>
        <span className={s.hidden}>Singed Cat</span>
        <Line text="SINGED CAT" size={135} className={s.wide} />
        <Line text="SINGED" size={222} className={s.narrow} />
        <Line text="CAT" size={440} className={s.narrow} />
      </p>
      <small className={s.legal}>© 2026 Singed Cat Hot Sauce. No cats were singed.</small>
    </footer>
  );
}
