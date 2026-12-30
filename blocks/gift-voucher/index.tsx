import { Darker_Grotesque } from "next/font/google";
import type { CSSProperties } from "react";
import { Designer } from "./designer";
import s from "./gift-voucher.module.css";

const face = Darker_Grotesque({ subsets: ["latin"], weight: ["500", "700", "900"] });

const theme = {
  "--sec-bg": "#ffb7d0",
  "--sec-fg": "#1d36c9",
  "--sec-muted": "#1d36c9",
  "--sec-accent": "#d93416",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-lit": "#e8492a",
  "--sec-accent-deep": "#a82209",
  "--sec-paper": "#ffffff",
  "--sec-shadow": "rgba(120, 20, 70, 0.28)",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function GiftVoucherSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="voucher-title">
      <Designer />
    </section>
  );
}
