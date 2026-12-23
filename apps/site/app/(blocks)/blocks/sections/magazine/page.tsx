import { Alumni_Sans, Source_Serif_4 } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Book } from "./book";
import s from "./magazine.module.css";

export const metadata = blockMetadata("sections", "magazine");

const display = Alumni_Sans({ subsets: ["latin"], variable: "--font-magazine-display" });
const body = Source_Serif_4({ subsets: ["latin"], variable: "--font-magazine-body" });

export default function MagazineSection() {
  return (
    <section
      className={`${s.root} ${display.variable} ${body.variable}`}
      aria-labelledby="magazine-title"
    >
      <h2 id="magazine-title" className={s.srOnly}>
        Halfway magazine, issue nine
      </h2>
      <Book />
    </section>
  );
}
