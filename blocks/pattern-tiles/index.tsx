import { Host_Grotesk } from "next/font/google";
import { Maker } from "./maker";
import s from "./pattern-tiles.module.css";

const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-pattern-tiles" });

export default function PatternTilesPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Maker />
    </main>
  );
}
