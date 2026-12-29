import { Figtree } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./order-restaurant-qr.module.css";
import { Table } from "./table";

const sans = Figtree({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#262e0e",
  "--sec-muted": "#5b6340",
  "--sec-accent": "#cb1f0f",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-deep": "#8f1207",
  "--sec-line": "#d5d9c8",
  "--sec-olive": "#2c3611",
  "--sec-olive-fg": "#ffffff",
  "--sec-olive-muted": "#c5cda6",
  "--sec-olive-line": "#5a6637",
  "--sec-shade": "#10150299",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function OrderRestaurantQrSection() {
  return (
    <section className={s.root} style={theme} aria-label="Order from table 12, Long Coal">
      <Table />
    </section>
  );
}
