import { Gabarito } from "next/font/google";
import { Game } from "./game";
import s from "./game-colours.module.css";

const round = Gabarito({ subsets: ["latin"], variable: "--font-shore" });

export default function GameColoursPage() {
  return (
    <main className={`${s.root} ${round.variable}`}>
      <Game />
    </main>
  );
}
