import { Cormorant, Hanken_Grotesk } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Shelf } from "./shelf";
import s from "./sticky-story.module.css";

export const metadata = blockMetadata("sections", "sticky-story");

const serif = Cormorant({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-shelf-display",
});
const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-shelf-body" });

export default function BookshelfSection() {
  return (
    <section
      className={`${s.root} ${serif.variable} ${sans.variable}`}
      aria-labelledby="shelf-title"
    >
      <h2 id="shelf-title" className={s.title}>
        The <em>Long</em> Afternoon
      </h2>
      <Shelf />
    </section>
  );
}
