import { Host_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./bento.module.css";
import { BentoTiles } from "./bento-tiles";

const body = Host_Grotesk({ subsets: ["latin"], weight: ["300", "400", "500"] });

export const metadata = blockMetadata("sections", "bento");

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#161718",
  "--sec-muted": "#66696c",
  "--sec-accent": "#ff4a1c",
  "--sec-accent-fg": "#161718",
  "--sec-tile": "#f1f2f2",
  "--sec-chip": "#e4e5e6",
  "--sec-ink": "#161718",
  "--sec-ink-fg": "#ffffff",
  "--sec-tick": "#b9bcbe",
  "--font-display": body.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function BentoSection() {
  return (
    <section className={s.root} style={theme}>
      <h2 className={s.srOnly}>Why small shops buy their power from Halden</h2>
      <BentoTiles />
    </section>
  );
}
