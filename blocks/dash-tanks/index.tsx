import { Gabarito } from "next/font/google";
import { Board } from "./board";
import s from "./dash-tanks.module.css";

const sans = Gabarito({ subsets: ["latin"], variable: "--font-tanks" });

export default function DashTanksPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Board />
    </main>
  );
}
