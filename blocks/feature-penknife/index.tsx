import { Host_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./feature-penknife.module.css";
import { Penknife } from "./section";

const grotesk = Host_Grotesk({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#fbeeb0",
  "--sec-fg": "#1b2242",
  "--sec-muted": "#676239",
  "--sec-accent": "#1c3fd6",
  "--sec-accent-fg": "#ffffff",
  "--sec-line": "#d9c983",
  // The enamel of the handle, the lens, and the flat shadow on the table.
  "--handle": "#1c3fd6",
  "--handle-light": "#4d72ff",
  "--handle-dark": "#0f2596",
  "--glass": "rgb(196 226 255 / .72)",
  "--shadow": "#eedc8b",
  "--font-display": grotesk.style.fontFamily,
  "--font-body": grotesk.style.fontFamily,
} as CSSProperties;

export default function FeaturePenknifePage() {
  return (
    <section className={s.root} style={theme} aria-labelledby="knife-title">
      <Penknife />
    </section>
  );
}
