import { Alegreya_Sans, Protest_Revolution, Source_Serif_4 } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { Donate } from "./donate";
import s from "./donate.module.css";

const serif = Source_Serif_4({ subsets: ["latin"], weight: ["600", "700"] });
const sans = Alegreya_Sans({ subsets: ["latin"], weight: ["400", "500"] });
const brush = Protest_Revolution({ subsets: ["latin"], weight: "400" });

export const metadata = blockMetadata("sections", "donate");

const theme = {
  "--sec-bg": "#24435a",
  "--sec-fg": "#ffffff",
  "--sec-muted": "#c3dcd6",
  "--sec-accent": "#c4f5d3",
  "--sec-accent-fg": "#1d3650",
  "--sec-panel": "#223a57",
  "--sec-option": "#ffffff",
  "--sec-option-fg": "#223a57",
  "--sec-option-muted": "#4d6278",
  "--sec-shade": "#1f3b55",
  "--sec-light": "#8fd0b8",
  "--sec-ground": "#1b3149",
  "--font-display": serif.style.fontFamily,
  "--font-body": sans.style.fontFamily,
  "--font-brush": brush.style.fontFamily,
} as CSSProperties;

export default function DonateSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="donate-title">
      {/* Photo: Marita Kavelashvili, Unsplash (photo-1542273917363-3b1817f69a2d), in greyscale. */}
      <div className={s.photo} aria-hidden="true">
        {/* biome-ignore lint/performance/noImgElement: blended into two tones by CSS */}
        <img src="/sections/donate/forest.webp" alt="" />
      </div>
      <Donate />
    </section>
  );
}
