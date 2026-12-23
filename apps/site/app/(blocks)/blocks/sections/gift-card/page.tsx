import { Crimson_Pro } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./gift-card.module.css";
import { GiftForm } from "./gift-form";

const face = Crimson_Pro({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

export const metadata = blockMetadata("sections", "gift-card");

const theme = {
  "--sec-bg": "#f3dfe0",
  "--sec-surface": "#fffaf3",
  "--sec-fg": "#451a20",
  "--sec-muted": "#7c5a5b",
  "--sec-line": "#dfcac4",
  "--sec-accent": "#8b2233",
  "--sec-accent-fg": "#fff6ec",
  "--sec-panel": "#58162a",
  "--sec-panel-lit": "#8f2437",
  "--sec-velvet": "#a01424",
  "--sec-velvet-deep": "#5e0915",
  "--sec-velvet-edge": "#d44a50",
  "--sec-lining": "#efc4b4",
  "--sec-ribbon": "#d8a24c",
  "--sec-ribbon-deep": "#7b4a14",
  "--sec-ribbon-lit": "#fbe6ae",
  "--sec-shadow": "rgba(92, 24, 34, 0.3)",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function GiftCardSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="gift-title">
      <GiftForm />
    </section>
  );
}
