import { Krona_One, Lexend } from "next/font/google";
import type { CSSProperties } from "react";
import { Carousel } from "./carousel";
import s from "./game-lobby.module.css";

const display = Krona_One({ subsets: ["latin"], weight: "400" });
const body = Lexend({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#4050a6",
  "--sec-fg": "#fff3dc",
  "--sec-muted": "#d3d9ff",
  "--sec-accent": "#d42b23",
  "--sec-accent-fg": "#ffffff",
  "--sec-deep": "#303d88",
  "--sec-line": "#6674c4",
  "--sec-ink": "#231f52",
  "--sec-gold": "#ffcf6b",
  // The ride and its light
  "--ride-red": "#e2342b",
  "--ride-cream": "#fff0d4",
  "--ride-brass": "#f2b544",
  "--ride-dark": "#241a48",
  "--ride-glow": "#ffc266",
  "--ride-shadow": "#1f2866",
  // One colour for every animal, and the lighter tone of its belly, ears or shell
  "--hare-coat": "#ffb93c",
  "--hare-light": "#ffe2a4",
  "--heron-coat": "#93d1f8",
  "--heron-light": "#d3edfc",
  "--pig-coat": "#ff8bab",
  "--pig-light": "#ffc0d1",
  "--snail-coat": "#74dab4",
  "--snail-light": "#c0f1dc",
  "--goat-coat": "#c4a5f6",
  "--goat-light": "#e8dcfd",
  "--whale-coat": "#17a3a6",
  "--whale-light": "#a8e8de",
  "--tortoise-coat": "#86c748",
  "--tortoise-light": "#d2ed9d",
  "--hedgehog-coat": "#f07a35",
  "--hedgehog-light": "#ffd3a9",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

export default function GameLobbySection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="lobby-title">
      <Carousel />
    </section>
  );
}
