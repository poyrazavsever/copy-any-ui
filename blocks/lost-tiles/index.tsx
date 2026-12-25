import { Hanken_Grotesk } from "next/font/google";
import s from "./lost-tiles.module.css";
import { Wall } from "./wall";

const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-tiles" });

export default function LostTilesPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Wall />
    </main>
  );
}
