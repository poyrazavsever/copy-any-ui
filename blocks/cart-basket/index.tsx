import { Sen } from "next/font/google";
import type { CSSProperties } from "react";
import { Cart } from "./cart";
import s from "./cart-basket.module.css";

const sen = Sen({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffb45c",
  "--sec-fg": "#30340f",
  "--sec-muted": "#5b5f3c",
  "--sec-accent": "#2c5535",
  "--sec-accent-fg": "#ffffff",
  "--sec-panel": "#ffffff",
  "--sec-soft": "#f4f3ea",
  "--sec-line": "#e4e3d5",
  "--sec-error": "#a8290f",
  "--basket-shade": "#9c6a56",
  "--font-display": sen.style.fontFamily,
  "--font-body": sen.style.fontFamily,
} as CSSProperties;

export default function CartBasketSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="cart-basket-title">
      <Cart />
    </section>
  );
}
