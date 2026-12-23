import { Instrument_Sans } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Join } from "./join";
import s from "./membership-card.module.css";
import { MetalCard } from "./metal-card";

export const metadata = blockMetadata("sections", "membership-card");

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-membership" });

export default function MembershipCardSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="membership-card-title">
      <div className={s.copy}>
        <h2 id="membership-card-title" className={s.title}>
          One card, every pool
        </h2>
        <p className={s.sub}>
          Swim at 140 lidos and bathhouses, as often as you like. €38 a month, towels included.
        </p>
        <Join />
      </div>
      <MetalCard />
    </section>
  );
}
