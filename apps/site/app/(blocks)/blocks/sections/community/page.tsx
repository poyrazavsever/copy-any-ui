import { Schibsted_Grotesk } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./community.module.css";
import { Orbit } from "./orbit";

export const metadata = blockMetadata("sections", "community");

const grotesk = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-community" });

export default function CommunitySection() {
  return (
    <section className={`${s.root} ${grotesk.variable}`} aria-labelledby="community-title">
      <Orbit>
        <h2 id="community-title" className={s.title}>
          For people who talk to their plants
        </h2>
        <p className={s.lead}>
          The Windowsill Club swaps cuttings, pots and advice every second Sunday.
        </p>
      </Orbit>
    </section>
  );
}
