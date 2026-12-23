import { Instrument_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { QuoteForm } from "./quote-form";
import s from "./quote-form.module.css";

const face = Instrument_Sans({ subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata = blockMetadata("sections", "quote-form");

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#17211f",
  "--sec-muted": "#64706d",
  "--sec-line": "#dfe5e3",
  "--sec-accent": "#17211f",
  "--sec-accent-fg": "#ffffff",
  "--sec-dab": "#f0a92b",
  "--sec-error": "#b3341d",
  // the side panel: dry wall above, paint below
  "--sec-side": "#0a1413",
  "--sec-side-fg": "#f4faf7",
  "--sec-side-muted": "#a9c3bb",
  "--sec-paint-top": "#0c2f2b",
  "--sec-paint": "#0f7a66",
  "--sec-paint-edge": "#5fd0b2",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function QuoteFormSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="quote-title">
      <QuoteForm />
    </section>
  );
}
