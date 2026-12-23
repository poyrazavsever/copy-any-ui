import { Jost, Newsreader } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { AppShelf } from "./app-shelf";
import s from "./integrations.module.css";

const display = Newsreader({ subsets: ["latin"], weight: "variable", axes: ["opsz"] });
const body = Jost({ subsets: ["latin"], weight: ["400", "500"] });

export const metadata = blockMetadata("sections", "integrations");

const theme = {
  "--sec-bg": "#050506",
  "--sec-fg": "#f5f3ee",
  "--sec-muted": "#a3a19b",
  "--sec-accent": "#f5f3ee",
  "--sec-accent-fg": "#111113",
  "--sec-field": "#17171a",
  "--sec-line": "rgba(245, 243, 238, 0.14)",
  "--sec-glow": "rgba(74, 128, 150, 0.34)",
  "--sec-shine": "#ffffff",
  "--sec-shade": "#000000",
  "--tile-coral": "#ee5a45",
  "--tile-amber": "#eda42b",
  "--tile-leaf": "#3fae5a",
  "--tile-teal": "#1f9c98",
  "--tile-sky": "#3f97e6",
  "--tile-ink": "#3152c4",
  "--tile-plum": "#7d3fae",
  "--tile-rose": "#d8427f",
  "--tile-paper": "#e4e1d9",
  "--tile-coal": "#33343a",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function IntegrationsSection() {
  return (
    <section
      className={`${s.root} ${body.className}`}
      style={theme}
      aria-labelledby="integrations-title"
    >
      <div className={s.copy}>
        <h2 id="integrations-title" className={s.title}>
          Works with what you have
        </h2>
        <p className={s.lede}>
          Twenty-eight apps, connected both ways. Change something in one and the others hear about
          it.
        </p>
      </div>
      <AppShelf />
    </section>
  );
}
