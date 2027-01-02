import { Phone } from "lucide-react";
import { Albert_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Booking } from "./booking";
import { DAYS, dayName, PEOPLE, priceOf, STEPS, slotsFor, VISITS, visitOf } from "./clinic";
import { ContactLens, Eye, Glasses, PictureChart } from "./drawings";
import s from "./eye-clinic.module.css";
import { LensStage } from "./lens";
import { LightCheck } from "./light-check";
import { Nav } from "./nav";
import { Reasons } from "./reasons";
import { VisitProvider } from "./state";

const albert = Albert_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#0e2a47",
  "--sec-muted": "#48617a",
  "--sec-accent": "#b93424",
  "--sec-accent-fg": "#ffffff",
  "--sec-coral": "#ff7a66",
  "--sec-glacier": "#d9eff7",
  "--sec-glacier-deep": "#a9d8e8",
  "--sec-line": "#c9dae4",
  "--sec-on-ink": "#c3d8e6",
  "--font-display": albert.style.fontFamily,
  "--font-body": albert.style.fontFamily,
} as CSSProperties;

const TREATMENTS = [
  {
    name: "Glasses",
    price: "£95 to £420",
    unit: "a pair, lenses included",
    art: <Glasses />,
    good: "Nothing touches the eye, and there is a lens for nearly every prescription.",
    less: "They steam up, slip and get sat on. The edge of your view stays uncorrected.",
    after: "An eye test every two years, or sooner if we ask.",
  },
  {
    name: "Contact lenses",
    price: "£18 to £46",
    unit: "a month, after a £58 fitting",
    art: <ContactLens />,
    good: "Clear right to the edges. Good for sport, rain and wearing any sunglasses.",
    less: "They carry a small risk of serious infection. Clean, dry hands every time, and no water near them.",
    after: "A lens check every year, and a pair of glasses for rest days.",
  },
  {
    name: "Laser surgery",
    price: "£1,200 to £2,900",
    unit: "an eye, paid to the hospital",
    art: <Eye />,
    good: "Many people need glasses less afterwards, some hardly at all.",
    less: "It cannot be undone. Dry eyes and glare at night are common at first, and a few people lose some sight for good.",
    after: "Several checks in the first months. Most people still need reading glasses with age.",
  },
];

const URGENT = [
  ["Sight that suddenly goes", "In one eye or both, all of it or part, even if it comes back."],
  ["New flashes or floaters", "Above all with a shadow or curtain across your view."],
  ["A painful red eye", "More so if light hurts, sight is blurred or you wear contact lenses."],
  ["A chemical in the eye", "Rinse with clean running water for 20 minutes first, then go."],
];

const FRAMES = [
  ["Single vision glasses", "from £95"],
  ["Varifocal glasses", "from £210"],
  ["The dearest pair we make", "£420"],
  ["Monthly contact lenses", "from £18 a month"],
  ["Daily contact lenses", "up to £46 a month"],
];

const starts = STEPS.map((_, index) =>
  STEPS.slice(0, index).reduce((sum, step) => sum + step.minutes, 0),
);

export default function EyeClinicPage() {
  const first = slotsFor("test")[0];
  return (
    <VisitProvider>
      <div className={s.root} style={theme} id="top">
        <Nav />
        <main>
          <section className={s.hero} aria-labelledby="hero-title">
            <LensStage>
              <div className={s.heroText}>
                <h1 id="hero-title">How sharp is far away?</h1>
                <p>
                  Eye tests, glasses, contact lenses and honest advice about surgery, in a small
                  practice by the harbour in Otterhead.
                </p>
                <div className={s.heroAct}>
                  <a className={s.button} href="#book">
                    Book an eye test
                  </a>
                  <p>
                    Next free: {dayName(first.day)}, {first.time}
                  </p>
                </div>
              </div>
            </LensStage>
          </section>

          <section className={s.section} id="reasons" aria-labelledby="reasons-title">
            <h2 id="reasons-title">What brings you here?</h2>
            <Reasons />
          </section>

          <section className={s.visit} id="visit" aria-labelledby="visit-title">
            <div className={s.visitHead}>
              <h2 id="visit-title">Forty minutes, one chair</h2>
              <p>
                This is the full eye test, drawn to scale. Most of it is you, looking. One person
                stays with you from the first question to the last.
              </p>
            </div>
            <ol className={s.ruler}>
              {STEPS.map((step, index) => (
                <li
                  key={step.name}
                  style={{ "--minutes": step.minutes, "--depth": index } as CSSProperties}
                >
                  <span className={s.mark} aria-hidden="true">
                    {starts[index]}
                  </span>
                  <h3>{step.name}</h3>
                  <p>{step.text}</p>
                  <b>{step.minutes} min</b>
                </li>
              ))}
            </ol>
          </section>

          <section className={s.urgent} id="urgent" aria-labelledby="urgent-title">
            <div className={s.urgentHead}>
              <h2 id="urgent-title">Do not wait for an appointment</h2>
              <p>
                With any of these, ring us and come straight in. If we are closed, call 111 or go to
                A&amp;E.
              </p>
              <a className={s.call} href="tel:+441632960683">
                <Phone aria-hidden="true" size={22} />
                01632 960683
              </a>
            </div>
            <ul>
              {URGENT.map(([name, text]) => (
                <li key={name}>
                  <h3>{name}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className={s.checkSection} id="check" aria-labelledby="check-title">
            <h2 id="check-title">Can you read this from arm’s length?</h2>
            <p className={s.checkNote}>
              <b>This is not an eye test.</b> Screens and rooms differ, and it cannot tell you that
              your eyes are well. It is a minute’s look at how small print feels today.
            </p>
            <LightCheck />
          </section>

          <section className={s.compare} id="compare" aria-labelledby="compare-title">
            <h2 id="compare-title">Glasses, lenses or surgery</h2>
            <p className={s.lead}>None of them is best for everybody. This is how they differ.</p>
            <div className={s.columns}>
              {TREATMENTS.map((item) => (
                <article key={item.name}>
                  {item.art}
                  <h3>{item.name}</h3>
                  <p className={s.price}>
                    <b>{item.price}</b>
                    <span>{item.unit}</span>
                  </p>
                  <div>
                    <h4>What is good</h4>
                    <p>{item.good}</p>
                  </div>
                  <div>
                    <h4>What is not</h4>
                    <p>{item.less}</p>
                  </div>
                  <div>
                    <h4>Afterwards</h4>
                    <p>{item.after}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className={s.children} id="children" aria-labelledby="children-title">
            {/* Photo: Unsplash 1518780664697 */}
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/blocks/eye-clinic/red-house.webp"
              alt="A small red house with a white door on a grassy hill"
              width={900}
              height={900}
              loading="lazy"
            />
            <div>
              <h2 id="children-title">“A red house!” counts as an answer</h2>
              <p>
                Children rarely say that things look blurred, because to them it has always been so.
                Bring them for a first test at about four, or sooner if something seems off. They
                name pictures instead of letters.
              </p>
              <PictureChart />
              <h3>Worth a test if they often</h3>
              <ul>
                <li>sit very close to the screen or the book</li>
                <li>close or cover one eye to look at things</li>
                <li>rub their eyes, or have headaches after school</li>
                <li>have one eye that seems to turn</li>
              </ul>
            </div>
          </section>

          <section className={s.section} id="people" aria-labelledby="people-title">
            <h2 id="people-title">You always know who you are seeing</h2>
            <ul className={s.people}>
              {PEOPLE.map((person) => (
                <li key={person.id}>
                  <h3>{person.name}</h3>
                  <p className={s.role}>{person.role}</p>
                  <p className={s.note}>{person.note}</p>
                  <p className={s.week}>
                    <span className={s.srOnly}>
                      Here on{" "}
                      {DAYS.filter((day) => person.free[day.id])
                        .map((day) => day.long)
                        .join(", ")}
                    </span>
                    {DAYS.map((day) => (
                      <span
                        key={day.id}
                        aria-hidden="true"
                        data-in={Boolean(person.free[day.id]) || undefined}
                      >
                        {day.short}
                      </span>
                    ))}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className={s.prices} id="prices" aria-labelledby="prices-title">
            <div className={s.big}>
              <h2 id="prices-title">A full eye test costs</h2>
              <p className={s.giant}>£{visitOf("test").price}</p>
              <p>
                The photographs and your written prescription are included. Take it to any optician
                you like.
              </p>
            </div>
            <div>
              <h3>Other visits</h3>
              <dl>
                {VISITS.filter((visit) => visit.id !== "test").map((visit) => (
                  <div key={visit.id}>
                    <dt>{visit.name}</dt>
                    <dd>{priceOf(visit.price)}</dd>
                  </div>
                ))}
              </dl>
              <h3>To wear</h3>
              <dl>
                {FRAMES.map(([name, price]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{price}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className={s.book} id="book" aria-labelledby="book-title">
            <h2 id="book-title">Pick a time</h2>
            <Booking />
          </section>
        </main>

        <footer className={s.footer}>
          <p className={s.brand}>Otterhead Eyes</p>
          <p>
            4 Beacon Steps
            <br />
            Otterhead, by the slipway
          </p>
          <p>
            Monday to Friday, 9.00 to 17.30
            <br />
            Saturday, 9.00 to 13.00
          </p>
          <p>
            <a href="tel:+441632960683">01632 960683</a>
            <br />
            <a href="mailto:hello@otterhead-eyes.example">hello@otterhead-eyes.example</a>
          </p>
        </footer>
      </div>
    </VisitProvider>
  );
}
