import { Schibsted_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { Free } from "./free";
import { HalfWall } from "./half-wall";
import { Hero } from "./hero";
import s from "./house-painter.module.css";
import { PaintPot } from "./paint-pot";
import { Sum } from "./sum";
import { TwoLights } from "./two-lights";
import { Week } from "./week";

const schibsted = Schibsted_Grotesk({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#14171a",
  "--page-muted": "#5a6167",
  "--page-line": "#d9dcde",
  "--page-pale": "#f1f2f2",
  "--font-display": schibsted.style.fontFamily,
  "--font-body": schibsted.style.fontFamily,
} as CSSProperties;

export default function HousePainterPage() {
  return (
    <PaintPot theme={theme}>
      <main id="top">
        <Hero />
        <Week />
        <Sum />
        <TwoLights />
        <HalfWall />
        <Free />

        <section className={s.asked} aria-labelledby="asked-title">
          <h2 id="asked-title">Fair questions</h2>
          <dl>
            <div>
              <dt>Do I have to move out?</dt>
              <dd>
                No. You lose one room at a time and you get it back every evening to walk through.
              </dd>
            </div>
            <div>
              <dt>Does it smell?</dt>
              <dd>
                Wall paint is water-based and mostly gone by the next morning. Woodwork takes a day
                longer.
              </dd>
            </div>
            <div>
              <dt>What if I hate the colour?</dt>
              <dd>
                You will have seen a patch a metre wide, in your own light, before I open the big
                tin.
              </dd>
            </div>
            <div>
              <dt>Old house, old paint?</dt>
              <dd>
                Paint from before the seventies can hold lead. I test it first and never sand it
                dry.
              </dd>
            </div>
          </dl>
        </section>
      </main>

      <footer className={s.footer}>
        <p className={s.brand}>Hallam, painter</p>
        <p>
          Yusuf Hallam, 6 Plumb Row, Averley
          <br />
          On the ladder since 2009
        </p>
        <p>
          <a href="tel:+441632960562">01632 960562</a>
          <br />
          <a href="mailto:yusuf@hallampaints.example">yusuf@hallampaints.example</a>
        </p>
      </footer>
    </PaintPot>
  );
}
