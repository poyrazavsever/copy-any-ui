import { Fredoka } from "next/font/google";
import { Game } from "./game";
import s from "./game-animals.module.css";

const round = Fredoka({ subsets: ["latin"], variable: "--font-beds" });

export default function GameAnimalsPage() {
  return (
    <main className={`${s.root} ${round.variable}`}>
      <Game />
    </main>
  );
}
