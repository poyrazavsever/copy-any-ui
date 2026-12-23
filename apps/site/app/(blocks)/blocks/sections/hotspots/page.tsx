import { Rethink_Sans } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./hotspots.module.css";
import { Room } from "./room";

export const metadata = blockMetadata("sections", "hotspots");

const sans = Rethink_Sans({ subsets: ["latin"], variable: "--font-hotspots" });

export default function HotspotsSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="hotspots-title">
      <Room titleId="hotspots-title" />
    </section>
  );
}
