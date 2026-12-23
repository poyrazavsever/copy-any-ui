import { Bodoni_Moda, League_Gothic, STIX_Two_Text, UnifrakturMaguntia } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { NewsPile } from "./news-pile";
import { papers } from "./papers";
import s from "./press.module.css";

export const metadata = blockMetadata("sections", "press");

const text = STIX_Two_Text({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-press-text",
});
const black = UnifrakturMaguntia({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-press-black",
});
const didone = Bodoni_Moda({ subsets: ["latin"], variable: "--font-press-didone" });
const poster = League_Gothic({ subsets: ["latin"], variable: "--font-press-poster" });

export default function PressSection() {
  return (
    <section
      className={`${s.root} ${text.variable} ${black.variable} ${didone.variable} ${poster.variable}`}
      aria-labelledby="press-title"
    >
      <NewsPile papers={papers}>
        <h2 id="press-title" className={s.title}>
          Read all about Keeper
        </h2>
        <p className={s.lead}>
          We turn unmanned lighthouses into rooms for two. It did not stay quiet for long.
        </p>
      </NewsPile>
    </section>
  );
}
