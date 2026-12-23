import { Bebas_Neue, Comfortaa, DM_Mono, Newsreader, Syne, Zilla_Slab } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { DiscPile } from "./disc-pile";
import s from "./logo-wall.module.css";

const display = Newsreader({ subsets: ["latin"], axes: ["opsz"] });
const wide = Syne({ subsets: ["latin"], weight: "700" });
const round = Comfortaa({ subsets: ["latin"], weight: "700" });
const slab = Zilla_Slab({ subsets: ["latin"], weight: "700" });
const tall = Bebas_Neue({ subsets: ["latin"], weight: "400" });
const mono = DM_Mono({ subsets: ["latin"], weight: "500" });

export const metadata = blockMetadata("sections", "logo-wall");

const theme = {
  "--sec-bg": "#0b0b0a",
  "--sec-fg": "#f4f1ea",
  "--sec-muted": "#a19d94",
  "--sec-accent": "#e9e4d8",
  "--sec-accent-fg": "#171613",
  "--sec-disc": "#262523",
  "--sec-disc-hover": "#32302d",
  "--font-display": display.style.fontFamily,
  "--font-body": wide.style.fontFamily,
  "--font-wide": wide.style.fontFamily,
  "--font-round": round.style.fontFamily,
  "--font-slab": slab.style.fontFamily,
  "--font-tall": tall.style.fontFamily,
  "--font-mono-mark": mono.style.fontFamily,
} as CSSProperties;

export default function LogoWallSection() {
  return (
    <section className={s.root} style={theme}>
      <DiscPile>
        <h2>
          Who we
          <br />
          work with
        </h2>
      </DiscPile>
    </section>
  );
}
