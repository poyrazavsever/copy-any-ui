import { ArrowDown } from "lucide-react";
import { Archivo, Libre_Caslon_Display } from "next/font/google";
import s from "./about-serif.module.css";
import { Ribbon } from "./ribbon";

const serif = Libre_Caslon_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-serif-display",
});
const sans = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-serif-body",
});

const years = [
  {
    year: "2016",
    text: "Ines typeset a cookbook for a friend and found forty mistakes in the final file. The friend told two other friends.",
  },
  {
    year: "2019",
    text: "Tobias left a newspaper and brought his red pencils. We took the room above the bike shop and bought one good lamp.",
  },
  {
    year: "2023",
    text: "A museum asked for a catalogue in nine weeks. We said eleven, delivered in ten, and have made every one since.",
  },
];

const people = [
  { name: "Ines Calloway", job: "Design and type" },
  { name: "Tobias Renn", job: "Editor, keeper of the red pencil" },
  { name: "Maud Okafor", job: "Pictures and rights" },
  { name: "Jonah Vesely", job: "Print and paper" },
];

export default function AboutSerifPage() {
  return (
    <div className={`${s.root} ${serif.variable} ${sans.variable}`}>
      <header className={s.top}>
        <a href="#top" className={s.logo}>
          <span className={s.srOnly}>Second Proof, home</span>
          <svg viewBox="0 0 44 44" aria-hidden="true">
            <circle cx="22" cy="22" r="22" />
            <path d="M12 23.500c3-6 6-6 7.500-1s4.500 5 7.500-1 4-5 5-3M12 31h20" />
          </svg>
        </a>
        <nav aria-label="On this page">
          <a href="#start">Start</a>
          <a href="#people">People</a>
          <a href="#find">Find us</a>
        </nav>
      </header>

      <main>
        <div className={s.title}>
          <h1>About Us</h1>
          <a href="#start" className={s.down}>
            <span className={s.srOnly}>Read how it started</span>
            <ArrowDown aria-hidden="true" strokeWidth={1} />
          </a>
        </div>

        <section className={s.intro} aria-labelledby="serif-intro">
          <dl className={s.facts}>
            <div>
              <dt>We make</dt>
              <dd>Books</dd>
              <dd>Magazines</dd>
              <dd>Exhibition catalogues</dd>
            </div>
            <div>
              <dt>Write</dt>
              <dd>
                <a href="mailto:hello@secondproof.example">hello@secondproof.example</a>
              </dd>
            </div>
          </dl>
          <div className={s.lead}>
            <h2 id="serif-intro">The first proof finds the typos. The second finds the book.</h2>
            <div className={s.columns}>
              <p>
                We are a small editorial studio. Four people, two long tables and a wall of paper
                samples. Writers and museums come to us with a manuscript, a deadline and usually a
                box of pictures.
              </p>
              <p>
                We read all of it before we draw anything. Then we edit, set, proof and stand next
                to the press until the red is right. Six titles a year is our limit, and we keep to
                it.
              </p>
            </div>
          </div>
        </section>

        <Ribbon words={["Second", "Proof"]} />

        <section id="start" className={s.story} aria-labelledby="serif-story">
          <h2 id="serif-story">How it started</h2>
          <ol>
            {years.map(({ year, text }) => (
              <li key={year}>
                <span className={s.year}>{year}</span>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="people" className={s.people} aria-labelledby="serif-people">
          <h2 id="serif-people">Who does what</h2>
          <ul>
            {people.map(({ name, job }) => (
              <li key={name}>
                <span className={s.name}>{name}</span>
                <span>{job}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer id="find" className={s.find}>
        <h2>
          Above the bike shop,
          <br />
          14 Tanner’s Row, Ghent
        </h2>
        <div className={s.details}>
          <p>
            Ring twice.
            <br />
            The first ring is broken.
          </p>
          <p>
            Monday to Thursday
            <br />
            10:00 to 17:30
          </p>
          <p>
            <a href="mailto:hello@secondproof.example">hello@secondproof.example</a>
            <br />
            <a href="tel:+3295550142">+32 9 555 01 42</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
