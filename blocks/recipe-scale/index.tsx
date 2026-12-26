import { Rethink_Sans, Rozha_One } from "next/font/google";
import { Kitchen } from "./kitchen";
import s from "./recipe-scale.module.css";

const display = Rozha_One({ subsets: ["latin"], weight: "400", variable: "--font-recipe-display" });
const body = Rethink_Sans({ subsets: ["latin"], variable: "--font-recipe-body" });

export default function RecipeScaleSection() {
  return (
    <section className={`${s.root} ${display.variable} ${body.variable}`}>
      <Kitchen />
    </section>
  );
}
