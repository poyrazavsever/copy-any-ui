import { Besley, Reddit_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Build } from "./build";
import s from "./first-call.module.css";
import { TOTAL } from "./plan";

const display = Besley({ subsets: ["latin"], weight: ["600"] });
const body = Reddit_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#fdfdfb",
  "--sec-fg": "#16382e",
  "--sec-muted": "#566a62",
  "--sec-line": "#d5dcd7",
  "--sec-accent": "#b64a20",
  "--sec-accent-fg": "#ffffff",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function FirstCallSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="first-call-title">
      <h2 id="first-call-title">From call to keys in {TOTAL} weeks</h2>
      <Build />
    </section>
  );
}
