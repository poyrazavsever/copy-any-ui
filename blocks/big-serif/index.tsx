import { Instrument_Sans, Playfair } from "next/font/google";
import s from "./big-serif.module.css";
import { Headline } from "./headline";

const serif = Playfair({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-walk-display",
});
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-walk-body" });

const walks = [
  { name: "Down the Orr", where: "From the spring to the sea wall", km: 118, days: 7 },
  { name: "Four ferries", where: "Island paths, with waiting", km: 64, days: 4 },
  { name: "The old mail road", where: "Over the pass and back by bus", km: 41, days: 2 },
];

export default function BigSerifHero() {
  return (
    <main className={`${s.root} ${serif.variable} ${sans.variable}`}>
      <Headline>
        <header className={s.bar}>
          <a href="#top" className={s.brand}>
            Dawdle
          </a>
          <nav aria-label="Main">
            <a href="#walks">Walks</a>
            <a href="#post">By post</a>
          </nav>
        </header>
        <div className={s.side} data-side>
          <p>A magazine for people who would rather walk. Issue 14 follows a river to the sea.</p>
          <a href="#walks">
            Read issue 14
            <svg viewBox="0 0 32 12" aria-hidden="true">
              <path d="M0 6h30M25 1l5 5-5 5" />
            </svg>
          </a>
        </div>
      </Headline>
      <section className={s.issue} id="walks">
        <h2>Three walks, 223 kilometres</h2>
        <ul>
          {walks.map((w) => (
            <li key={w.name}>
              <h3>{w.name}</h3>
              <p>{w.where}</p>
              <p className={s.far}>{w.km} km</p>
              <p className={s.far}>{w.days} days</p>
            </li>
          ))}
        </ul>
        <p className={s.post} id="post">
          Dawdle comes by post four times a year. It takes its time.
        </p>
      </section>
    </main>
  );
}
