import { Host_Grotesk, Spline_Sans_Mono } from "next/font/google";
import { Player } from "./player";
import s from "./player-sleeve.module.css";

const display = Host_Grotesk({ subsets: ["latin"], variable: "--font-sleeve-display" });
const mono = Spline_Sans_Mono({ subsets: ["latin"], variable: "--font-sleeve-body" });

export default function PlayerSleevePage() {
  return (
    <main className={`${s.root} ${display.variable} ${mono.variable}`}>
      <Player />
    </main>
  );
}
