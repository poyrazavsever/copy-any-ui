import { Abril_Fatface, Cormorant, Hanken_Grotesk } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./about-split.module.css";
import { Bands } from "./bands";

export const metadata = blockMetadata("sections", "about-split");

const serif = Cormorant({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-as-serif",
});
const poster = Abril_Fatface({ subsets: ["latin"], weight: "400", variable: "--font-as-poster" });
const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-as-sans" });

export default function AboutSplitSection() {
  return (
    <section
      className={`${s.root} ${serif.variable} ${poster.variable} ${sans.variable}`}
      aria-labelledby="about-title"
    >
      <header className={s.head}>
        <h2 id="about-title" className={s.title}>
          About us
        </h2>
        <svg className={s.stamp} viewBox="0 0 160 160" aria-hidden="true">
          <circle cx="80" cy="80" r="78.8" />
          <g data-spin>
            <path id="about-stamp-ring" d="M80 80m-58 0a58 58 0 1 1 116 0a58 58 0 1 1 -116 0" />
            <text>
              <textPath href="#about-stamp-ring" textLength="360">
                Oddment Press • Printed by hand •&#160;
              </textPath>
            </text>
          </g>
          <text className={s.mark} x="80" y="97" textAnchor="middle">
            O
          </text>
        </svg>
      </header>

      <div className={s.body}>
        <dl className={s.facts}>
          <div>
            <dt>Printers</dt>
            <dd>Wren Alcott</dd>
            <dd>Tobias Fenn</dd>
          </div>
          <div>
            <dt>Workshop</dt>
            <dd>14 Tannery Row</dd>
            <dd>Open Tuesday to Friday</dd>
          </div>
          <div>
            <dt>Write to us</dt>
            <dd>
              <a href="mailto:hello@oddment.example">hello@oddment.example</a>
            </dd>
          </div>
        </dl>
        <div className={s.story}>
          <p className={s.statement}>
            We bought a broken press for forty pounds and never gave it back.
          </p>
          <div className={s.columns}>
            <p>
              That was 2011. It took a winter to get it running, and by spring the neighbours were
              asking for posters. We still set most jobs in wood and metal type, by hand, one colour
              at a time.
            </p>
            <p>
              Today there are two of us, three presses and a cat. We print for bakeries, bands and
              small publishers, and we would rather do forty good sheets than four thousand dull
              ones.
            </p>
          </div>
        </div>
      </div>

      <Bands
        rows={[
          ["Oddment", "posters"],
          ["Oddment", "books"],
          ["Oddment", "tickets"],
          ["Oddment", "labels"],
          ["Oddment", "signs"],
          ["Oddment", "maps"],
          ["Oddment", "covers"],
        ]}
      />
    </section>
  );
}
