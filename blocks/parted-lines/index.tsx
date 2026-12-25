import { Archivo } from "next/font/google";
import { Field } from "./field";
import s from "./parted-lines.module.css";

// One family: as wide and heavy as it goes for the name, regular for the sentence.
const sans = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-parted" });

const shows = [
  { name: "Undertow", when: "Friday 14 March, 19:30", href: "#undertow" },
  { name: "Nine Chairs", when: "Saturday 29 March, 20:00", href: "#nine-chairs" },
  { name: "Slow Rope", when: "Thursday 10 April, 19:30", href: "#slow-rope" },
];

export default function PartedLinesHero() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="osier">
      <Field
        id="osier"
        name="Osier"
        line="A dance house in an old rope mill. The floor opens at seven."
        shows={shows}
      />
    </section>
  );
}
