import { Caprasimo, Figtree } from "next/font/google";
import { Game } from "./game";
import s from "./game-stitch.module.css";

const fat = Caprasimo({ subsets: ["latin"], weight: "400", variable: "--font-fat" });
const sans = Figtree({ subsets: ["latin"], variable: "--font-thread" });

export default function GameStitchPage() {
  return (
    <main className={`${s.root} ${fat.variable} ${sans.variable}`}>
      <Game />
    </main>
  );
}
