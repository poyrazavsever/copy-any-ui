import { Manrope } from "next/font/google";
import s from "./lost-monster.module.css";
import { Ruffle } from "./ruffle";

const sans = Manrope({ subsets: ["latin"], variable: "--font-lost" });

export default function LostMonsterPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Ruffle />
    </main>
  );
}
