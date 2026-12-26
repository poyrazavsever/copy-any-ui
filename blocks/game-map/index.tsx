import { Fredoka, Nunito_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Game } from "./game";
import s from "./game-map.module.css";

const fredoka = Fredoka({ subsets: ["latin"], axes: ["wdth"] });
const nunito = Nunito_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#27bdbb",
  "--sec-shallow": "#7fe0cf",
  "--sec-deep": "#0fa0ab",
  "--sec-fg": "#07333f",
  "--sec-muted": "#3f6069",
  "--sec-card": "#fbfffe",
  "--sec-line": "#cfe5e5",
  "--sec-accent": "#ff7350",
  "--sec-accent-fg": "#2b0d05",
  "--sec-accent-low": "#c9472a",
  "--sec-star": "#ffb91f",
  "--sec-sand": "#efc283",
  "--sec-moss": "#97c24f",
  "--sec-rock": "#b99be8",
  "--sec-snow": "#cfe0f3",
  "--font-display": fredoka.style.fontFamily,
  "--font-body": nunito.style.fontFamily,
} as CSSProperties;

export default function GameMapSection() {
  return (
    <section className={s.root} style={theme} aria-label="Level map">
      <Game />
    </section>
  );
}
