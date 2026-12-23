import { Mona_Sans } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { type Band, Calculator } from "./calculator";
import s from "./price-slider.module.css";

export const metadata = blockMetadata("sections", "price-slider");

const sans = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-price-slider" });

const bands: Band[] = [
  { upTo: 100, cents: 0 },
  { upTo: 1000, cents: 30 },
  { upTo: 5000, cents: 22 },
  { upTo: 10000, cents: 16 },
  { upTo: 25000, cents: 11 },
];

export default function PriceSliderSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="price-slider-title">
      <header className={s.head}>
        <h2 id="price-slider-title" className={s.title}>
          Pay for what you post
        </h2>
        <p className={s.sub}>The more parcels you send, the less each one costs.</p>
      </header>
      <Calculator bands={bands} start={2400} />
    </section>
  );
}
