import { Figtree, Gabarito } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./newsletter.module.css";
import { Zoomies } from "./zoomies";

const display = Gabarito({ subsets: ["latin"], weight: ["700", "900"] });
const body = Figtree({ subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata = blockMetadata("sections", "newsletter");

const theme = {
  "--sec-bg": "#f5f0e5",
  "--sec-fg": "#1f1a14",
  "--sec-muted": "#6b6256",
  "--sec-accent": "#f7b516",
  "--sec-accent-fg": "#1f1a14",
  "--sec-surface": "#fffdf8",
  "--sec-line": "#d5cbb8",
  "--sec-button": "#1f1a14",
  "--sec-button-fg": "#fffdf8",
  "--sec-shade": "rgba(94, 72, 40, 0.2)",
  "--sec-paper": "#ffffff",
  "--sec-paper-fold": "#e2d9c8",
  "--sec-paper-dark": "#bfb29b",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function NewsletterSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="newsletter-title">
      <Zoomies />
    </section>
  );
}
