import { Archivo } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { Dial } from "./dial";
import s from "./image-trail.module.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"] });

export const metadata = blockMetadata("sections", "image-trail");

const theme = {
  "--sec-bg": "#dcdddb",
  "--sec-fg": "#161714",
  "--sec-muted": "#585a55",
  "--sec-accent": "#e4472b",
  "--sec-accent-fg": "#161714",
  "--sec-line": "#a3a5a0",
  "--sec-shadow": "rgba(22, 23, 20, 0.34)",
  "--block-red": "#e4472b",
  "--block-white": "#f7f7f4",
  "--block-blue": "#7d9bf5",
  "--block-yellow": "#f0b429",
  "--font-display": archivo.style.fontFamily,
  "--font-body": archivo.style.fontFamily,
} as CSSProperties;

export default function ImageTrailSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="it-title">
      <Dial />
    </section>
  );
}
