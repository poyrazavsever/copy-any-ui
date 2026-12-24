import { Jura } from "next/font/google";
import { Deck } from "./deck";
import s from "./synth-deck.module.css";

const face = Jura({ subsets: ["latin"], variable: "--font-deck" });

export default function SynthDeckPage() {
  return (
    <main className={`${s.root} ${face.variable}`}>
      <Deck />
    </main>
  );
}
