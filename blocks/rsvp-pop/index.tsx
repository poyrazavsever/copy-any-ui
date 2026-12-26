import { Fraunces, Instrument_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Invitation } from "./invitation";
import s from "./rsvp-pop.module.css";

const display = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "WONK", "opsz"],
});
const body = Instrument_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ddd0f3",
  "--sec-fg": "#3a1b51",
  "--sec-muted": "#654a7c",
  "--sec-accent": "#3a1b51",
  "--sec-accent-fg": "#fbf6ff",
  "--sec-line": "#b7a3d6",
  "--sec-field": "#eee6fa",
  // The papers the card is cut from.
  "--grape": "#3a1b51",
  "--sky": "#54307a",
  "--hill": "#6d4699",
  "--moon": "#ffd0a3",
  "--apricot": "#ff9a56",
  "--lilac": "#d9c9f4",
  "--white": "#fbf6ff",
  "--fold": "#d8c8ee",
  "--chair": "#6d4699",
  "--tree": "#1c5a41",
  "--slit": "#0f4430",
  "--hedge": "#38895a",
  "--grass": "#6fb75c",
  "--stem": "#2c7a4c",
  "--shade": "#12402c",
  "--lawn": "#8ccb72",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function RsvpPopPage() {
  return (
    <section className={s.root} style={theme} aria-labelledby="rsvp-title">
      <Invitation />
    </section>
  );
}
