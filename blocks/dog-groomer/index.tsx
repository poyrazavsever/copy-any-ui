import { Baloo_2, Mukta } from "next/font/google";
import type { CSSProperties } from "react";
import { Booking, PuppyLink, QuickBook } from "./booking";
import { CombDog } from "./comb-dog";
import s from "./dog-groomer.module.css";
import { Groom } from "./groom";
import { Prices } from "./prices";
import { Puppy } from "./puppy";
import { FROM_PRICE, PUPPY_MINUTES, PUPPY_PRICE } from "./salon";
import { SalonProvider } from "./state";

const display = Baloo_2({ subsets: ["latin"], weight: ["700", "800"] });
const body = Mukta({ subsets: ["latin"], weight: ["400", "500", "700"] });

const theme = {
  "--page-bg": "#c4cbfd",
  "--page-fg": "#3a2016",
  "--page-muted": "#5d4238",
  "--page-accent": "#ffe81f",
  "--page-accent-fg": "#3a2016",
  "--page-pale": "#e9ecff",
  "--page-deep": "#a3aef6",
  "--page-line": "#929ee6",
  "--page-soft": "#d3d8ff",
  "--page-lemon-shade": "#e3c900",
  "--page-white": "#ffffff",
  "--page-error": "#9c1c12",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const RULES = [
  {
    name: "Distemper, parvovirus, hepatitis",
    ask: "Required",
    when: "Up to date on the schedule your vet gave you, usually a booster every three years.",
  },
  {
    name: "Leptospirosis",
    ask: "Required",
    when: "Within the last 12 months.",
  },
  {
    name: "Kennel cough",
    ask: "Recommended",
    when: "Ask your vet if it suits your dog. We do not turn anyone away without it.",
  },
  {
    name: "Rabies",
    ask: "Not needed",
    when: "In the UK it is only for dogs that travel abroad.",
  },
];

export default function DogGroomerPage() {
  return (
    <SalonProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Burr & Biscuit
          </a>
          <nav aria-label="Main">
            <a href="#prices">Prices</a>
            <a href="#groom">The groom</a>
            <a href="#nervous">Nervous dogs</a>
            <a href="#puppies">Puppies</a>
            <a href="#vaccines">Vaccines</a>
          </nav>
          <a className={s.button} href="#book">
            Book a groom
          </a>
        </header>

        <main>
          <section className={s.hero} aria-labelledby="hero-title">
            <h1 id="hero-title">Comb the dog</h1>
            <p className={s.intro}>
              This is Hob, half done. Pull the comb through the rest, then bring us yours. Dog
              grooming in Hallowick, from £{FROM_PRICE}.
            </p>
            <p className={s.where}>
              9 Otter Row, Hallowick
              <br />
              Tuesday to Saturday, 9.00 to 17.30
              <br />
              <a href="tel:+441632960863">01632 960863</a>
            </p>
            <CombDog />
          </section>

          <Prices />
          <Groom />

          <section className={s.nervous} id="nervous" aria-labelledby="nervous-title">
            <h2 id="nervous-title">
              If your dog says no, <span className={s.stop}>we stop.</span>
            </h2>
            <div className={s.promises}>
              <p>
                <b>You can stay.</b> There is a chair by the table. Some dogs settle with you there,
                some settle faster without. We try both.
              </p>
              <p>
                <b>Tuesday at nine is the quiet one.</b> One dog in the building until 11.30, no
                dryers running next door, no bell on the door.
              </p>
              <p>
                <b>Half a groom is fine.</b> You pay for the half we did, and come back for the rest
                when your dog is ready.
              </p>
              <p>
                <b>We never sedate.</b> If grooming is too much for your dog, we say so, and your
                vet can talk you through what is safe.
              </p>
            </div>
          </section>

          <section className={s.puppies} id="puppies" aria-labelledby="puppies-title">
            <Puppy />
            <div>
              <h2 id="puppies-title">The first visit is mostly biscuits</h2>
              <p>
                For puppies up to six months, once your vet says they can go out and meet other
                dogs. No clippers and no full bath. The only job is to find out that this place is
                all right.
              </p>
              <ol>
                <li>
                  <b>10 min</b> Sniff the room, stand on the table, get down again
                </li>
                <li>
                  <b>10 min</b> A soft brush, and the dryer heard from across the room
                </li>
                <li>
                  <b>10 min</b> Paws held, one nail tipped, towel, biscuit
                </li>
              </ol>
              <PuppyLink>
                Book a puppy visit, {PUPPY_MINUTES} min, £{PUPPY_PRICE}
              </PuppyLink>
            </div>
          </section>

          <section className={s.vaccines} id="vaccines" aria-labelledby="vaccines-title">
            <h2 id="vaccines-title">Bring the vaccination card</h2>
            <p className={s.card}>
              Or a photo of it. We look at it once a year, on your first visit of the year.
            </p>
            <table>
              <caption className={s.srOnly}>What we ask for each vaccination</caption>
              <thead className={s.srOnly}>
                <tr>
                  <th scope="col">Vaccination</th>
                  <th scope="col">Do we ask for it</th>
                  <th scope="col">When</th>
                </tr>
              </thead>
              <tbody>
                {RULES.map((rule) => (
                  <tr key={rule.name}>
                    <th scope="row">{rule.name}</th>
                    <td>
                      <span className={rule.ask === "Required" ? s.must : undefined}>
                        {rule.ask}
                      </span>
                    </td>
                    <td>{rule.when}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={s.poorly}>
              Coughing, itching or an upset stomach? Stay home and ring us. Moving a visit because a
              dog is poorly costs nothing, even on the day.
            </p>
          </section>

          <Booking />
        </main>

        <footer className={s.footer}>
          <p className={s.sign}>Burr & Biscuit</p>
          <p>
            9 Otter Row, Hallowick
            <br />
            Tuesday to Saturday, 9.00 to 17.30
          </p>
          <p>
            <a href="tel:+441632960863">01632 960863</a>
            <br />
            <a href="mailto:hello@burrandbiscuit.example">hello@burrandbiscuit.example</a>
          </p>
        </footer>
        <QuickBook />
      </div>
    </SalonProvider>
  );
}
