import { Epilogue } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./product-spice.module.css";
import { Shop } from "./shop";

const epilogue = Epilogue({ subsets: ["latin"], style: ["normal", "italic"] });

const theme = {
  "--sec-bg": "#c4006a",
  "--sec-fg": "#ffffff",
  "--sec-muted": "#ffd9ec",
  "--sec-accent": "#ffc21a",
  "--sec-accent-fg": "#3a0524",
  "--sec-deep": "#9c0055",
  "--sec-ink": "#3a0524",
  "--sec-enamel": "#fffdfc",
  "--sec-enamel-shade": "#ecdfe6",
  "--font-display": epilogue.style.fontFamily,
  "--font-body": epilogue.style.fontFamily,
} as CSSProperties;

export default function ProductSpiceSection() {
  return (
    <section className={s.root} style={theme} aria-label="Tumble and Clove, mix your own tin">
      <Shop />
    </section>
  );
}
