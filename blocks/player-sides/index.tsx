import { Outfit } from "next/font/google";
import { Player } from "./player";
import s from "./player-sides.module.css";

const sans = Outfit({ subsets: ["latin"], variable: "--font-sides" });

export default function PlayerSidesPage() {
  return (
    <main className={`${s.root} ${sans.variable}`} data-side="a">
      <Player />
    </main>
  );
}
