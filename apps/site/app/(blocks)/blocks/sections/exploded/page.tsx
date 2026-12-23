import { Albert_Sans } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./exploded.module.css";
import { ExplodedView } from "./exploded-view";

export const metadata = blockMetadata("sections", "exploded");

const sans = Albert_Sans({ subsets: ["latin"], variable: "--font-exploded" });

const specs = [
  ["Weight", "410 g"],
  ["On low", "62 hours"],
  ["Full charge", "3 hours"],
];

export default function ExplodedSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="exploded-title">
      <ExplodedView>
        <header className={s.head}>
          <h2 id="exploded-title" className={s.title}>
            Wick 2, in seven parts
          </h2>
          <dl className={s.specs}>
            {specs.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </header>
      </ExplodedView>
    </section>
  );
}
