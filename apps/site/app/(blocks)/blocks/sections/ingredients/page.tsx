import { Schibsted_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { FlavourSwitch } from "./flavour-switch";
import s from "./ingredients.module.css";

const face = Schibsted_Grotesk({ subsets: ["latin"], weight: ["500", "700", "900"] });

export const metadata = blockMetadata("sections", "ingredients");

const theme = {
  "--sec-bg": "#a30f2d",
  "--sec-fg": "#fff6f1",
  "--sec-muted": "#f7ccd0",
  "--sec-accent": "#fff6f1",
  "--sec-accent-fg": "#6d0519",
  // one trio per flavour: lit centre, dark edge, faint word; the page takes them in turn
  "--sec-cherry": "#b41233",
  "--sec-cherry-edge": "#4c0415",
  "--sec-cherry-word": "#d0385a",
  "--sec-cherry-fg": "#fff6f1",
  "--sec-cherry-muted": "#ffd0d6",
  "--sec-mango": "#fbb22a",
  "--sec-mango-edge": "#e27a08",
  "--sec-mango-word": "#ffcb60",
  "--sec-mango-fg": "#451c02",
  "--sec-mango-muted": "#5f2d06",
  "--sec-kiwi": "#4f8f1d",
  "--sec-kiwi-edge": "#163d10",
  "--sec-kiwi-word": "#76b13c",
  "--sec-kiwi-fg": "#f8ffe9",
  "--sec-kiwi-muted": "#e0f3c4",
  "--sec-shadow": "rgba(40, 4, 8, 0.34)",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function IngredientsSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="ingredients-title">
      <FlavourSwitch />
    </section>
  );
}
