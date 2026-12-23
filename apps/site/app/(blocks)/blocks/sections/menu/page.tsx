import { Caprasimo, Hanken_Grotesk } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { DishWheel } from "./dish-wheel";
import s from "./menu.module.css";

export const metadata = blockMetadata("sections", "menu");

const display = Caprasimo({ subsets: ["latin"], weight: "400", variable: "--font-menu-display" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-menu-body" });

export default function MenuSection() {
  return (
    <section
      className={`${display.variable} ${body.variable} ${s.section}`}
      aria-labelledby="menu-title"
    >
      <h2 id="menu-title" className={s.word}>
        <span className={s.hidden}>Tonight at </span>Gordal.
      </h2>
      <DishWheel />
    </section>
  );
}
