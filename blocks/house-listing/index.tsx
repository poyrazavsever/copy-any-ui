import { Hedvig_Letters_Sans, Instrument_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { House } from "./house";
import s from "./house-listing.module.css";

const display = Hedvig_Letters_Sans({ subsets: ["latin"], weight: "400" });
const body = Instrument_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#edeeea",
  "--sec-fg": "#2b211b",
  "--sec-muted": "#645a53",
  "--sec-line": "#c9cac3",
  "--sec-floor": "#fbfbf9",
  "--sec-accent": "#2c5d4c",
  "--sec-accent-fg": "#ffffff",
  "--sec-accent-muted": "#c3d8cf",
  "--sec-light": "#ffdf9a",
  "--sec-error": "#a02c1c",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function HouseListingPage() {
  return (
    <div className={s.root} style={theme}>
      <House />
    </div>
  );
}
