import { Hanken_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { ServiceRows } from "./service-rows";
import { pounds, services, together, weeksText } from "./services";
import s from "./services-rows.module.css";

const sans = Hanken_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#e8e6e1",
  "--sec-fg": "#10231b",
  "--sec-muted": "#525d56",
  "--sec-line": "#c9c7c0",
  "--sec-accent": "#c9ef3f",
  "--sec-accent-fg": "#10231b",
  "--sec-accent-line": "#a3c52a",
  "--sec-button-fg": "#f4fbdc",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function ServicesRowsSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="services-rows-title">
      <header className={s.intro}>
        <h2 id="services-rows-title">Five ways to work with our studio</h2>
        <p>
          Take one, or all five in this order: {weeksText(together.weeks)}, from{" "}
          {pounds(together.from)}.
        </p>
      </header>
      <ServiceRows services={services} />
    </section>
  );
}
