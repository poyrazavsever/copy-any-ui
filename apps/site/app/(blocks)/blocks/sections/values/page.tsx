import { Nunito_Sans, Quicksand } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Garden, type Value } from "./garden";
import s from "./values.module.css";

export const metadata = blockMetadata("sections", "values");

const round = Quicksand({ subsets: ["latin"], variable: "--font-values-round" });
const body = Nunito_Sans({ subsets: ["latin"], variable: "--font-values-body" });

const values: Value[] = [
  {
    plant: "fern",
    name: "Patience",
    text: "Some seeds take two winters. We would rather wait than force them.",
  },
  {
    plant: "poppy",
    name: "Candour",
    text: "If a packet failed in our own beds, the label says so.",
  },
  {
    plant: "wheat",
    name: "Thrift",
    text: "We mend tools, save string and print on both sides.",
  },
  {
    plant: "olive",
    name: "Company",
    text: "Nobody weeds alone. Every bed has two names on its marker.",
  },
  {
    plant: "umbel",
    name: "Curiosity",
    text: "One row in ten is for the thing we have never tried.",
  },
  {
    plant: "bells",
    name: "Return",
    text: "Take a handful in spring, bring a handful back in autumn.",
  },
];

export default function ValuesSection() {
  return (
    <section
      className={`${s.root} ${round.variable} ${body.variable}`}
      aria-labelledby="values-title"
    >
      <Garden values={values}>
        <h2 id="values-title" className={s.title}>
          What we grow&nbsp;by
        </h2>
        <p className={s.note}>Fennmoor Seed Library, Wells</p>
      </Garden>
    </section>
  );
}
