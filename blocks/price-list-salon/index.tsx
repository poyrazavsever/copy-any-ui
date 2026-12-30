import { Hedvig_Letters_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { PriceList } from "./price-list";
import s from "./price-list-salon.module.css";

const hedvig = Hedvig_Letters_Sans({ subsets: ["latin"], weight: "400" });

const theme = {
  "--sec-bg": "#fbdfe4",
  "--sec-fg": "#0f3d2a",
  "--sec-muted": "#48634f",
  "--sec-faint": "#74816f",
  "--sec-accent": "#0f3d2a",
  "--sec-accent-fg": "#fbdfe4",
  "--sec-accent-muted": "#c3cdbf",
  "--sec-line": "#d5b9ba",
  "--font-display": hedvig.style.fontFamily,
  "--font-body": hedvig.style.fontFamily,
} as CSSProperties;

export default function PriceListSalonSection() {
  return (
    <section aria-labelledby="price-list-title" className={s.root} style={theme}>
      <PriceList />
    </section>
  );
}
