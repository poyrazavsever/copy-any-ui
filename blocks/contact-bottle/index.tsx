import { Alegreya_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./contact-bottle.module.css";
import { BottlePost } from "./note";

const humanist = Alegreya_Sans({ subsets: ["latin"], weight: ["400", "500", "700", "800"] });

const theme = {
  "--sec-bg": "#05222a",
  "--sec-fg": "#e6f6ea",
  "--sec-muted": "#a9ccc4",
  "--sec-accent": "#ff8a3c",
  "--sec-accent-fg": "#2b1204",
  // From the bright strip at the horizon to the dark water in front.
  "--sea-1": "#24716f",
  "--sea-2": "#1d6466",
  "--sea-3": "#17575b",
  "--sea-4": "#114a50",
  "--sea-5": "#0c3f47",
  "--sea-6": "#07333b",
  "--sea-light": "rgb(205 246 222 / .4)",
  "--glass": "#b5f0cb",
  "--glass-rim": "rgb(214 255 226 / .8)",
  "--glass-shine": "#f4fff3",
  "--cork": "#d9a066",
  "--cork-shade": "#a96a38",
  "--paper": "#eef7ea",
  "--paper-fg": "#0c3a40",
  "--paper-muted": "#46696a",
  "--paper-line": "#a9c4b8",
  "--paper-wrong": "#a8330a",
  "--font-display": humanist.style.fontFamily,
  "--font-body": humanist.style.fontFamily,
} as CSSProperties;

export default function ContactBottlePage() {
  return (
    <section className={s.root} style={theme} aria-labelledby="bottle-title">
      <BottlePost />
    </section>
  );
}
