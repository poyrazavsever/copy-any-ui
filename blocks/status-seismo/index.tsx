import { DM_Mono, Schibsted_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { Seismo } from "./seismo";
import s from "./status-seismo.module.css";

const sans = Schibsted_Grotesk({ subsets: ["latin"] });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"] });

const theme = {
  "--sec-bg": "#e6f1ea",
  "--sec-fg": "#143a2e",
  "--sec-muted": "#456659",
  "--sec-accent": "#e23d1c",
  "--sec-accent-text": "#b52c10",
  "--sec-accent-fg": "#ffffff",
  "--sec-paper": "#f6fbf8",
  "--sec-paper-side": "#cbded2",
  "--sec-rule": "#c4d9cc",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
  "--font-mono": mono.style.fontFamily,
} as CSSProperties;

export default function StatusSeismoPage() {
  return (
    <section className={s.root} style={theme} id="status" aria-labelledby="status-title">
      <Seismo />
    </section>
  );
}
