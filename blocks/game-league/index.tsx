import { Anton, Rubik } from "next/font/google";
import s from "./game-league.module.css";
import { League } from "./league";

const sans = Rubik({ subsets: ["latin"], variable: "--font-league" });
const numerals = Anton({ subsets: ["latin"], weight: "400", variable: "--font-league-numerals" });

export default function GameLeaguePage() {
  return (
    <main className={`${s.root} ${sans.variable} ${numerals.variable}`}>
      <League />
    </main>
  );
}
