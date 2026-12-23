import { Changa } from "next/font/google";
import s from "./podcast.module.css";
import { Shows } from "./shows";

const sans = Changa({ subsets: ["latin"], variable: "--font-podcast" });

export default function PodcastSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="podcast-title">
      <Shows titleId="podcast-title" />
    </section>
  );
}
