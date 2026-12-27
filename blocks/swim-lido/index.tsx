import { Montserrat_Alternates, Red_Hat_Text } from "next/font/google";
import type { CSSProperties } from "react";
import { Hero } from "./hero";
import { Lanes } from "./lanes";
import { Lessons } from "./lessons";
import { Pool } from "./pool";
import { Rules } from "./rules";
import { PoolProvider } from "./store";
import s from "./swim-lido.module.css";
import { Temperature } from "./temperature";
import { Tickets } from "./tickets";
import { Visit } from "./visit";
import { Winter } from "./winter";

const display = Montserrat_Alternates({ subsets: ["latin"], weight: ["700", "800"] });
const body = Red_Hat_Text({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#6fdee3",
  "--page-deep": "#35b4cb",
  "--page-cold": "#0d4a68",
  "--page-letter": "#0c4384",
  "--page-tile": "#fafefd",
  "--page-grout": "#cfe5e6",
  "--page-fg": "#08284d",
  "--page-muted": "#3f5a78",
  "--page-red": "#de2a26",
  "--page-red-deep": "#b01019",
  "--page-yellow": "#ffd22e",
  "--page-night": "#0a1c36",
  "--page-night-fg": "#e6f3f6",
  "--page-night-muted": "#a4bfd0",
  "--page-ember": "#ffb35c",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function SwimLidoPage() {
  return (
    <PoolProvider>
      <div className={s.root} style={theme} id="top">
        <Pool />
        <main>
          <Hero />
          <Lanes />
          <Temperature />
          <Tickets />
          <Lessons />
          <Rules />
          <Winter />
        </main>
        <Visit />
      </div>
    </PoolProvider>
  );
}
