import { Anybody, Onest } from "next/font/google";
import type { CSSProperties } from "react";
import { Board } from "./board";
import { Busy } from "./busy";
import s from "./climbing-gym.module.css";
import { Courses } from "./courses";
import { FigureParts } from "./figure";
import { FirstVisit } from "./first-visit";
import { Header } from "./header";
import { Kids } from "./kids";
import { Prices } from "./prices";
import { Visit } from "./visit";
import { Wall } from "./wall";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"] });
const body = Onest({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#eef1ef",
  "--page-fg": "#1f2a38",
  "--page-muted": "#505c6b",
  "--page-accent": "#1b52ff",
  "--page-accent-fg": "#ffffff",
  "--page-wall": "#e3e7e5",
  "--page-card": "#fafbfa",
  "--page-line": "#c9d0d0",
  "--page-mat": "#1f2a38",
  "--page-mat-soft": "#2c394b",
  "--page-on-mat": "#eef1ef",
  "--page-on-mat-soft": "#b4c0cd",
  "--page-lime": "#b6ec10",
  "--page-blue": "#1b52ff",
  "--page-melon": "#ff6249",
  "--page-violet": "#8440f2",
  "--figure-heel": "#ff6249",
  "--figure-bag": "#1b52ff",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function ClimbingGymPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <FigureParts />
      <Header />
      <main>
        <Wall>
          <h1>
            <span>New wall </span>
            <span>every </span>
            <span>Tuesday</span>
          </h1>
          <p>
            Bouldering in an old tram shed in Leeds. Pick a grade below, or take a wooden hand and
            climb it yourself.
          </p>
        </Wall>
        <Board />
        <FirstVisit />
        <Courses />
        <Busy />
        <Prices />
        <Kids />
      </main>
      <Visit />
    </div>
  );
}
