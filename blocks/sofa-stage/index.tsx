import { Gabarito } from "next/font/google";
import { Sofa } from "./sofa";
import s from "./sofa-stage.module.css";

const round = Gabarito({ subsets: ["latin"], variable: "--font-dollop" });

export default function SofaStageHero() {
  return (
    <main className={`${s.root} ${round.variable}`}>
      <Sofa />
    </main>
  );
}
