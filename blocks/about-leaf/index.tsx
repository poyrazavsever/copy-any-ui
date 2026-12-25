import { Rubik } from "next/font/google";
import s from "./about-leaf.module.css";
import { Monstera, Rubber, Snake } from "./pots";
import { Still } from "./still";
import { Window } from "./window";

const sans = Rubik({ subsets: ["latin"], variable: "--font-leaf" });

const work = [
  {
    Plant: Snake,
    title: "We bring them",
    text: "Someone walks your rooms with a light meter, then comes back with plants that will like it there.",
  },
  {
    Plant: Monstera,
    title: "We water them",
    text: "Every other Tuesday, before most people are in. We also dust the leaves and turn the pots.",
  },
  {
    Plant: Rubber,
    title: "We swap them",
    text: "A plant that is unhappy with you goes home to rest. We bring another and do not ask questions.",
  },
];

export default function AboutLeafPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Window still={<Still />}>
        <header className={s.top}>
          <a className={s.brand} href="#mossley">
            Mossley
          </a>
          <nav aria-label="Main">
            <a href="#what">What we do</a>
            <a href="#where">Visit</a>
          </nav>
        </header>
        <p className={s.deal}>
          You get the green.
          <br />
          We keep the watering can.
        </p>
        <h1>
          plants
          <br />
          on loan.
        </h1>
      </Window>

      <section className={s.started} aria-labelledby="leaf-started">
        <h2 id="leaf-started">How we started</h2>
        <div>
          <p className={s.big}>
            With eleven office plants in a skip behind a bank. Nine of them only needed a wash.
          </p>
          <p>
            That was in 2014. We carried them home on the tram, set them on the kitchen floor and
            lent them, one by one, to people we knew. When the kitchen was empty we had a waiting
            list, so we rented an old glasshouse from a tomato grower. We are still in it.
          </p>
        </div>
      </section>

      <section className={s.what} id="what" aria-labelledby="leaf-what">
        <h2 id="leaf-what">What we do</h2>
        <ul>
          {work.map(({ Plant, title, text }) => (
            <li key={title}>
              <Plant />
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.where} id="where" aria-labelledby="leaf-where">
        <h2 id="leaf-where">Where we are</h2>
        <div>
          <p className={s.big}>
            In the third glasshouse on Canal Road, the one with the blue door.
          </p>
          <address>
            Glasshouse 3, 18 Canal Road, Tarnwick
            <a href="mailto:hello@mossley.example">hello@mossley.example</a>
            <a href="tel:+445550163">555 0163</a>
          </address>
          <p>
            Come by on Fridays from 9:00 to 16:00. It is warm in there, so leave your coat in the
            car.
          </p>
        </div>
      </section>
    </main>
  );
}
