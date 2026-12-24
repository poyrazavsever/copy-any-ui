import { Albert_Sans } from "next/font/google";
import { Player } from "./player";
import s from "./player-dial.module.css";

const sans = Albert_Sans({ subsets: ["latin"], variable: "--font-dial" });

export default function PlayerDialPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Player />
    </main>
  );
}
