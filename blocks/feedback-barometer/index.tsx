import { Nunito } from "next/font/google";
import type { CSSProperties } from "react";
import { Barometer } from "./barometer";
import s from "./feedback-barometer.module.css";

const round = Nunito({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#86aed0",
  "--sec-bg-low": "#dde9f0",
  "--sec-fg": "#26313f",
  "--sec-muted": "#5a6675",
  "--sec-accent": "#f2563f",
  "--sec-accent-fg": "#ffffff",
  "--sec-enamel": "#fdfdfc",
  "--sec-line": "#d5dbe1",
  "--sec-soft": "#eef1f4",
  "--font-display": round.style.fontFamily,
  "--font-body": round.style.fontFamily,
} as CSSProperties;

export default function FeedbackBarometerPage() {
  return (
    <section className={s.root} style={theme} aria-label="Feedback">
      <Barometer />
    </section>
  );
}
