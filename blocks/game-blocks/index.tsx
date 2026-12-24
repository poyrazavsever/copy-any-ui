import { Baloo_2, Lilita_One } from "next/font/google";
import { Game } from "./game";
import s from "./game-blocks.module.css";

const display = Lilita_One({ subsets: ["latin"], weight: "400", variable: "--font-blocks" });
const sans = Baloo_2({ subsets: ["latin"], variable: "--font-blocks-text" });

export default function GameBlocksPage() {
  return (
    <main className={`${s.root} ${display.variable} ${sans.variable}`}>
      <Game />
    </main>
  );
}
