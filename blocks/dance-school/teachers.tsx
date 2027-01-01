import s from "./dance-school.module.css";
import { FORE, HEEL } from "./sole";

/** Each teacher is a pair of soles: what they wear and how they stand. */
const TEACHERS = [
  {
    name: "Odile Marchetti",
    does: "Ballet",
    line: "Danced in a touring company for nine years. Counts in French when she is tired.",
    shoe: "slipper",
    turn: 48,
  },
  {
    name: "Ruben Castellanos",
    does: "Waltz and salsa",
    line: "Learned to lead from a grandmother who never let him.",
    shoe: "heel",
    turn: 8,
  },
  {
    name: "Bettina Frost",
    does: "Tap",
    line: "Plates on her shoes since she was six. You hear her before you see her.",
    shoe: "tap",
    turn: 20,
  },
  {
    name: "Jun Aragaki",
    does: "Street",
    line: "Started on a car park roof. Teaches the slow version first.",
    shoe: "sneaker",
    turn: -10,
  },
] as const;

const SOLID =
  "M-2-48C13-49 21-36 21-20C21-6 13 2 13 16C15 34 12 48 0 48C-12 48-14 34-13 16C-13 4-21-6-20-22C-19-36-13-47-2-48Z";

function Shoe({ kind }: { kind: (typeof TEACHERS)[number]["shoe"] }) {
  if (kind === "slipper")
    return (
      <>
        <path d={SOLID} className={s.soleA} />
        <path
          d="M-1-39C8-39 13-31 13-22C13-12 7-9 0-9C-8-9-13-13-12-23C-11-32-8-39-1-39Z"
          className={s.soleB}
        />
        <path d="M0 24C7 24 8 30 7 35C6 40-6 40-7 35C-8 30-7 24 0 24Z" className={s.soleB} />
      </>
    );
  if (kind === "heel")
    return (
      <>
        <path d={FORE} className={s.soleA} />
        <path d="M-12 14L12 14L10 26L-9 26Z" className={s.soleA} />
        <path d={HEEL} className={s.soleB} />
      </>
    );
  if (kind === "tap")
    return (
      <>
        <path d={SOLID} className={s.soleA} />
        <path d="M-2-44C10-45 17-34 17-23L-16-23C-15-34-11-43-2-44Z" className={s.soleB} />
        <path d="M-10 27L10 27C11 36 8 44 0 44C-8 44-11 36-10 27Z" className={s.soleB} />
        <circle cx="0" cy="-32" r="2.4" className={s.soleA} />
        <circle cx="-5" cy="34" r="2" className={s.soleA} />
        <circle cx="5" cy="34" r="2" className={s.soleA} />
      </>
    );
  return (
    <>
      <path d={SOLID} className={s.soleA} transform="scale(1.06 1)" />
      <path
        d="M-16-30L0-37L16-30M-18-20L0-27L18-20M-16-10L0-17L16-10M-11 22L0 16L11 22M-11 32L0 26L11 32M-9 41L0 36L9 41"
        className={s.tread}
      />
    </>
  );
}

export function Teachers() {
  return (
    <section className={s.teachers} id="teachers" aria-labelledby="teachers-title">
      <h2 id="teachers-title">You will know them by their feet</h2>
      <ul>
        {TEACHERS.map((t) => (
          <li key={t.name}>
            <svg viewBox="-80 -64 160 128" aria-hidden="true">
              <g transform={`translate(-34 0) rotate(${-t.turn}) scale(-1 1)`}>
                <Shoe kind={t.shoe} />
              </g>
              <g transform={`translate(34 0) rotate(${t.turn})`}>
                <Shoe kind={t.shoe} />
              </g>
            </svg>
            <h3>{t.name}</h3>
            <p className={s.does}>{t.does}</p>
            <p>{t.line}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
