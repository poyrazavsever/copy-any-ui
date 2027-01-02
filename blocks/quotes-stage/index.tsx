import { Literata, Reddit_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { customers } from "./customers";
import s from "./quotes-stage.module.css";
import { Stage } from "./stage";

const serif = Literata({ subsets: ["latin"], axes: ["opsz"] });
const sans = Reddit_Sans({ subsets: ["latin"], weight: ["400", "600"] });

const theme = {
  "--sec-bg": "#f6f0f2",
  "--sec-fg": "#2e1029",
  "--sec-muted": "#6c5367",
  "--sec-line": "#dccfd6",
  "--sec-shape": "#e6d8df",
  "--sec-accent": "#f2482a",
  "--sec-accent-fg": "#2a0e25",
  "--font-display": serif.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function QuotesStageSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="quotes-stage-title">
      <header className={s.intro}>
        <h2 id="quotes-stage-title">Five people who stopped missing calls</h2>
        <p>They have their hands full. We pick up the phone.</p>
      </header>
      <Stage customers={customers} />
    </section>
  );
}
