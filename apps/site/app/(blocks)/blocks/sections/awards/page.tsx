import { Lexend } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Awards } from "./awards";
import s from "./awards.module.css";

export const metadata = blockMetadata("sections", "awards");

const sans = Lexend({ subsets: ["latin"], variable: "--font-awards" });

export default function AwardsSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="awards-title">
      <Awards>
        <h2 id="awards-title" className={s.title}>
          Things we
          <br />
          got to hang
        </h2>
      </Awards>
    </section>
  );
}
