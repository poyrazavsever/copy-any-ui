import { Fredoka } from "next/font/google";
import type { CSSProperties } from "react";
import { Phone } from "./phone";
import { voices } from "./voices";
import s from "./voices-cans.module.css";

const rounded = Fredoka({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffd028",
  "--sec-fg": "#3b1b0b",
  "--sec-muted": "#5e3714",
  "--sec-accent": "#3b1b0b",
  "--sec-accent-fg": "#fff4d6",
  "--sec-key": "#ffe07a",
  "--can-sky": "#55b9f0",
  "--can-sky-light": "#9bdcff",
  "--can-sky-dark": "#2b8dc9",
  "--can-tomato": "#f4512f",
  "--can-tomato-light": "#ff8a68",
  "--can-tomato-dark": "#c93418",
  "--can-paper": "#fff6df",
  "--can-paper-dark": "#ecd9ae",
  "--can-rim": "#fffdf6",
  "--can-inside": "#3b1b0b",
  "--string": "#3b1b0b",
  "--font-display": rounded.style.fontFamily,
  "--font-body": rounded.style.fontFamily,
} as CSSProperties;

export default function VoicesCansSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="cans-title">
      <Phone voices={voices} />
    </section>
  );
}
