import type { Metadata } from "next";
import { Rethink_Sans } from "next/font/google";
import s from "./hotspots.module.css";
import { Room } from "./room";

export const metadata: Metadata = { title: "Shoppable room" };

const sans = Rethink_Sans({ subsets: ["latin"], variable: "--font-hotspots" });

export default function HotspotsSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="hotspots-title">
      <Room titleId="hotspots-title" />
    </section>
  );
}
