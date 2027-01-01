import { Lexend } from "next/font/google";
import type { CSSProperties } from "react";
import { Booking } from "./booking";
import s from "./doctor-booking.module.css";

const face = Lexend({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#e6f2f1",
  "--sec-fg": "#0b3a44",
  "--sec-muted": "#466870",
  "--sec-line": "#bcd5d4",
  "--sec-field": "#ffffff",
  "--sec-accent": "#ffb27a",
  "--sec-accent-fg": "#0b3a44",
  "--sec-deep": "#0b4450",
  "--sec-deep-fg": "#ffffff",
  "--sec-deep-muted": "#a9ccd1",
  "--sec-error": "#a3281b",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function DoctorBookingPage() {
  return (
    <div className={s.root} style={theme}>
      <Booking />
    </div>
  );
}
