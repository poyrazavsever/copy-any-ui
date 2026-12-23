import { Jost } from "next/font/google";
import { FlipBoard } from "./flip-board";
import s from "./impact.module.css";

export const metadata = { title: "Impact · Section blocks · drapeui" };

const jost = Jost({ subsets: ["latin"], variable: "--font-impact" });

export default function ImpactSection() {
  return (
    <section className={`${s.root} ${jost.variable}`} aria-labelledby="impact-title">
      <FlipBoard>
        <h2 id="impact-title" className={s.title}>
          What the valley got back
        </h2>
      </FlipBoard>
    </section>
  );
}
