import { Albert_Sans, Kalnia } from "next/font/google";
import { Atlas } from "./atlas";
import s from "./star-atlas.module.css";
import { Still } from "./still";

const display = Kalnia({ subsets: ["latin"], axes: ["wdth"], variable: "--font-atlas-display" });
const body = Albert_Sans({ subsets: ["latin"], variable: "--font-atlas-body" });

export default function StarAtlasHero() {
  return (
    <section className={`${s.root} ${display.variable} ${body.variable}`}>
      <Atlas still={<Still />} />
    </section>
  );
}
