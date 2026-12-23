import { Albert_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { type Look, LookStack } from "./look-stack";
import s from "./lookbook.module.css";

const sans = Albert_Sans({ subsets: ["latin"], weight: ["400", "600"] });

export const metadata = blockMetadata("sections", "lookbook");

const theme = {
  "--sec-bg": "#e4e2dc",
  "--sec-fg": "#1c1b19",
  "--sec-muted": "#5f5c56",
  "--sec-accent": "#b3202c",
  "--sec-accent-fg": "#f6f4ef",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

/**
 * The words on the right read down the page as one line: Varde, autumn, winter, wardrobe, 2027.
 * `at` is the object-position that keeps the garment in view while its strip is narrow.
 *
 * Photos via Unsplash: Pew Nguyen (linen), Chidy Young (heel), Connie de Vries (coat),
 * Noah Smith (boots), Derick McKinney (leather).
 */
const looks: Look[] = [
  {
    file: "linen",
    word: "Varde",
    name: "Washed linen shirt",
    price: "€140",
    alt: "Pale linen shirts in a row on wooden hangers",
    at: "50% 34%",
  },
  {
    file: "heel",
    word: "Autumn",
    name: "Peep-toe heel",
    price: "€260",
    alt: "A single high heel throwing a long shadow, in black and white",
    at: "50% 40%",
  },
  {
    file: "coat",
    word: "Winter",
    name: "Bouclé coat, poppy",
    price: "€480",
    alt: "Shoulder of a red bouclé coat on a black hanger",
    at: "50% 45%",
  },
  {
    file: "boots",
    word: "Wardrobe",
    name: "Suede ankle boot",
    price: "€230",
    alt: "Tan suede ankle boots on dark blue cloth",
    at: "50% 45%",
  },
  {
    file: "leather",
    word: "2027",
    name: "Waxed leather jacket",
    price: "€620",
    alt: "Brown leather jacket hanging from a wooden rail",
    at: "50% 47%",
  },
];

export default function LookbookSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="lb-title">
      <h2 id="lb-title" className={s.hidden}>
        Varde autumn winter wardrobe 2027
      </h2>
      <LookStack looks={looks} />
    </section>
  );
}
