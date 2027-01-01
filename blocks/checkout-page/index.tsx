import { Onest } from "next/font/google";
import type { CSSProperties } from "react";
import { Checkout } from "./checkout";
import s from "./checkout-page.module.css";

const onest = Onest({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#23272f",
  "--sec-muted": "#5a6170",
  "--sec-line": "#d6dbe5",
  "--sec-accent": "#3a5fe0",
  "--sec-accent-fg": "#ffffff",
  "--sec-side": "#e8edfc",
  "--sec-side-line": "#c5d0f3",
  "--sec-field": "#838b9b",
  "--sec-card": "#dfa772",
  "--sec-card-light": "#ecbf91",
  "--sec-card-dark": "#b47c4b",
  "--sec-wrong": "#b3301c",
  "--font-display": onest.style.fontFamily,
  "--font-body": onest.style.fontFamily,
} as CSSProperties;

export default function CheckoutPage() {
  return (
    <main className={s.root} style={theme}>
      <Checkout />
    </main>
  );
}
