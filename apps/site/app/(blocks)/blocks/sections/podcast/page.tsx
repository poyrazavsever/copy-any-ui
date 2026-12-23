import { Changa } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./podcast.module.css";
import { Shows } from "./shows";

export const metadata = blockMetadata("sections", "podcast");

const sans = Changa({ subsets: ["latin"], variable: "--font-podcast" });

export default function PodcastSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="podcast-title">
      <Shows titleId="podcast-title" />
    </section>
  );
}
