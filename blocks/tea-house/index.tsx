import { Frank_Ruhl_Libre, Onest } from "next/font/google";
import type { CSSProperties } from "react";
import { Food } from "./food";
import { Hero } from "./hero";
import { Nav } from "./nav";
import { HouseProvider } from "./store";
import { Tastings } from "./tasting";
import s from "./tea-house.module.css";
import { TeaMap } from "./tea-map";
import { SteepTimer } from "./timer";
import { Tins } from "./tins";
import { Visit } from "./visit";

const display = Frank_Ruhl_Libre({ subsets: ["latin"] });
const body = Onest({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#dbe8df",
  "--page-pale": "#edf4ef",
  "--page-table": "#cbdcd2",
  "--page-fg": "#12312a",
  "--page-muted": "#3d5a50",
  "--page-line": "#a9c2b6",
  "--page-bottle": "#0f2b25",
  "--page-bottle-raised": "#1a3b33",
  "--page-bottle-fg": "#e6f0ea",
  "--page-bottle-muted": "#a3bfb4",
  "--page-accent": "#8d2f10",
  "--page-accent-deep": "#6f200a",
  "--page-accent-fg": "#fdf3e4",
  "--page-straw": "#e6c56a",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function TeaHousePage() {
  return (
    <HouseProvider>
      <div className={s.root} style={theme} id="top">
        <Nav />
        <main>
          <Hero />
          <TeaMap />
          <SteepTimer />
          <Food />
          <Tastings />
          <Tins />
        </main>
        <Visit />
      </div>
    </HouseProvider>
  );
}
