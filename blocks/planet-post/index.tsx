import { Bagel_Fat_One, Onest } from "next/font/google";
import { Game } from "./game";
import s from "./planet-post.module.css";

const round = Bagel_Fat_One({ subsets: ["latin"], weight: "400", variable: "--font-planet-round" });
const body = Onest({ subsets: ["latin"], variable: "--font-planet-body" });

export default function PlanetPostSection() {
  return (
    <section className={`${s.root} ${round.variable} ${body.variable}`} aria-label="Game">
      <Game title="Small planet post" />
    </section>
  );
}
