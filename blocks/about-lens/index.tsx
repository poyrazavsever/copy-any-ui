import { Plus } from "lucide-react";
import { Archivo } from "next/font/google";
import s from "./about-lens.module.css";
import { Focus, type Strip } from "./focus";

const sans = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-lens" });

const strips: Strip[] = [
  { src: "/blocks/about-lens/lens.webp", name: "Trial lens", alt: "A round glass lens in a black ring" },
  { src: "/blocks/about-lens/prism.webp", name: "Prism", alt: "A tall glass prism splitting a bar of light" },
  {
    src: "/blocks/about-lens/stack.webp",
    name: "Lens set",
    alt: "Six lenses in black rims, one above the other",
  },
  {
    src: "/blocks/about-lens/sphere.webp",
    name: "Slit light",
    alt: "A thin line of light bent by a glass ball",
  },
  {
    src: "/blocks/about-lens/barrel.webp",
    name: "Objective",
    alt: "The black barrel of a microscope objective",
  },
];

const promises = [
  {
    name: "Your time",
    text: "A first visit takes an hour. We have never found a way to do it in less.",
  },
  {
    name: "One surgeon",
    text: "Whoever measures your eyes also operates on them, and sees you after.",
  },
  {
    name: "Plain odds",
    text: "You hear every risk as a number out of a thousand, before you decide.",
  },
  {
    name: "The day after",
    text: "We call you the same evening and look at the eye the next morning.",
  },
];

const treatments = [
  {
    name: "Cataract",
    text: "We take out the clouded lens and put a clear one in its place. You are awake, you feel pressure but no pain, and you see light and colour the whole time.",
    facts: ["15 minutes", "Home the same day", "Reading after 2 days"],
  },
  {
    name: "Laser correction",
    text: "For short sight, long sight and astigmatism. The laser itself works for less than a minute; most of the visit is measuring.",
    facts: ["20 minutes", "Both eyes at once", "Driving after 1 day"],
  },
  {
    name: "Cornea",
    text: "Cross-linking when the cornea is getting thinner, and grafts when it is past that. We work with donor tissue from the national bank.",
    facts: ["40 to 90 minutes", "One eye at a time", "Check-ups for a year"],
  },
  {
    name: "Retina",
    text: "Tears, bleeding and swelling at the back of the eye. If you suddenly see flashes or a curtain, do not book. Call us.",
    facts: ["Same-day visits", "One night here", "Rest for 2 weeks"],
  },
];

/** A heading that is still coming into focus at one end. */
function Soft({ text, end }: { text: string; end: "left" | "right" }) {
  const letters = [...text];
  return (
    <>
      <span className={s.srOnly}>{text}</span>
      <span aria-hidden="true">
        {letters.map((l, i) => {
          const from = end === "left" ? i : letters.length - 1 - i;
          const blur = Math.max(0, 1 - from / 8) * 0.032;
          return blur > 0 && l !== " " ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: letters never change order
            <span key={i} style={{ filter: `blur(${blur.toFixed(3)}em)` }}>
              {l}
            </span>
          ) : (
            l
          );
        })}
      </span>
    </>
  );
}

export default function AboutLensPage() {
  return (
    <div className={`${s.root} ${sans.variable}`}>
      <header className={s.nav}>
        <a href="#top" className={s.brand}>
          Merrow
        </a>
        <nav aria-label="Main">
          <a href="#treatments">Treatments</a>
          <a href="#house">The clinic</a>
          <a href="#visit" className={s.book}>
            Book a visit
          </a>
        </nav>
      </header>

      <main id="top">
        <section className={s.hero}>
          <Focus title="We look closely" strips={strips} />
        </section>

        <section id="house" className={s.house} aria-labelledby="lens-house">
          <h2 id="lens-house">Four surgeons on one quiet floor</h2>
          <div>
            <p className={s.lead}>
              Merrow is an eye clinic in a former lens factory by the harbour. We do nothing but
              eyes, and no more than nine operations a day.
            </p>
            <div className={s.pair}>
              <p>
                The building was made for grinding glass, so it stands on its own foundations and
                does not shake when a tram goes by. That turned out to suit us very well.
              </p>
              <p>
                Dr Ines Halloran opened the clinic in 1994 with one microscope. It still works. It
                stands in the waiting room, and children are allowed to use it.
              </p>
            </div>
          </div>
        </section>

        <section className={s.promises} aria-labelledby="lens-promises">
          <h2 id="lens-promises">
            <Soft text="Things we" end="left" /> <br />
            <Soft text="keep steady" end="right" />
          </h2>
          {/* biome-ignore lint/performance/noImgElement: static block */}
          <img
            src="/blocks/about-lens/objective.webp"
            width={1200}
            height={1200}
            alt="Looking straight into a large lens, a window mirrored in its violet glass"
            loading="lazy"
          />
          <dl>
            {promises.map((p) => (
              <div key={p.name}>
                <dt>
                  <span>{p.name}</span>
                </dt>
                <dd>{p.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="treatments" className={s.treatments} aria-labelledby="lens-treatments">
          <h2 id="lens-treatments">What we treat</h2>
          <div>
            {treatments.map((t, i) => (
              <details key={t.name} name="lens-treatment" open={i === 0}>
                <summary>
                  {t.name}
                  <Plus aria-hidden="true" />
                </summary>
                <p>{t.text}</p>
                <ul>
                  {t.facts.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer id="visit" className={s.visit}>
        <h2>Come and have a look</h2>
        <div>
          <p>
            Merrow Eye Surgery
            <br />
            12 Glassworks Quay, second floor
          </p>
          <p>
            Monday to Friday, 8 to 18
            <br />
            Urgent calls at any hour
          </p>
          <a href="mailto:visit@merrow.example" className={s.write}>
            Book a visit
          </a>
        </div>
      </footer>
    </div>
  );
}
