import { Onest } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Mosaic, type Tile } from "./mosaic";
import s from "./stats.module.css";

export const metadata = blockMetadata("sections", "stats");

const sans = Onest({ subsets: ["latin"], variable: "--font-stats" });

const tiles: Tile[] = [
  { area: "a", value: "48.2", unit: "million", label: "baskets left our depots" },
  { area: "b", value: "312", label: "towns we now reach before breakfast" },
  { area: "c", value: "39%", label: "of orders arrive in under half an hour" },
  { area: "d", value: "×3", label: "more bakers than last year" },
  { area: "e", value: "16,500", unit: "things", label: "on the shelf, most of them edible" },
];

export default function StatsSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="stats-title">
      <header className={s.head}>
        <h2 id="stats-title" className={s.title}>
          Our year in groceries
        </h2>
        <p className={s.note}>Pantrio, 2026</p>
      </header>
      <Mosaic tiles={tiles} />
    </section>
  );
}
