import { Barlow, Barlow_Semi_Condensed } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./before-after.module.css";
import { type Row, Versus } from "./versus";

const display = Barlow_Semi_Condensed({ subsets: ["latin"], weight: ["600", "700"] });
const body = Barlow({ subsets: ["latin"], weight: ["400", "500"] });

export const metadata = blockMetadata("sections", "before-after");

const theme = {
  "--sec-bg": "#0b0908",
  "--sec-fg": "#f4ecdf",
  "--sec-muted": "#cfc4b6",
  "--sec-accent": "#f4ecdf",
  "--sec-accent-fg": "#17120e",
  "--sec-warm": "#f0730f",
  "--sec-cool": "#1b86cf",
  "--sec-warm-text": "#ffb673",
  "--sec-cool-text": "#8fd0ff",
  "--sec-spark": "#ffd9a0",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const rows: Row[] = [
  { them: "Burns gas to make heat", us: "Moves heat in from outside" },
  { them: "1 kW in, 0.9 kW of heat out", us: "1 kW in, 3.8 kW of heat out" },
  { them: "Needs a flue and a gas line", us: "Needs a wall and a socket" },
  { them: "Winter only", us: "Warm in January, cool in July" },
];

export default function BeforeAfterSection() {
  return (
    <section className={`${s.root} ${body.className}`} style={theme} aria-labelledby="versus-title">
      <Versus them="Your gas boiler" us="A Fennor heat pump" rows={rows}>
        <h2 id="versus-title" className={s.title}>
          Versus
        </h2>
        <p className={s.lede}>Same warm house. Two very different ways to get there.</p>
      </Versus>
    </section>
  );
}
