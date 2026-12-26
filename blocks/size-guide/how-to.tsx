import s from "./size-guide.module.css";

/* A tailor's dummy instead of a body: a plain form on a pole. */
const form =
  "M88 14h24v18c0 9 40 9 47 24 6 13-4 27-6 46-2 17-13 27-13 43 0 20 14 34 14 60H46c0-26 14-40 14-60 0-16-11-26-13-43-2-19-12-33-6-46 7-15 47-15 47-24z";

const steps = [
  {
    name: "Chest",
    text: "Under the arms and round the fullest part. Keep the tape level and breathe out.",
    art: (
      <>
        <path d="M97 205h6v45h-6zM68 250h64v6H68z" className={s.pole} />
        <path d={form} className={s.form} />
        <path d="M46.5 96q53.5 16 107 0l-1.4 13q-52 15-104.2 0z" className={s.band} />
      </>
    ),
  },
  {
    name: "Waist",
    text: "Where your trousers sit, not where you think they should. One finger fits under the tape.",
    art: (
      <>
        <path d="M97 205h6v45h-6zM68 250h64v6H68z" className={s.pole} />
        <path d={form} className={s.form} />
        <path d="M60 140q40 13 80 0l.5 13q-40.5 13-81 0z" className={s.band} />
      </>
    ),
  },
  {
    name: "Inside leg",
    text: "Lay a pair that fits you flat on a table. Measure from the crotch seam down to the hem.",
    art: (
      <>
        <path
          d="M58 14h84c3 26 8 44 9 74l-6 168h-34l-9-150h-4l-9 150H55L49 88c1-30 6-48 9-74z"
          className={s.form}
        />
        <path d="M94 106h-12L74 256h12.5z" className={s.band} />
      </>
    ),
  },
];

export function HowTo() {
  return (
    <div className={s.how}>
      <h3>Measure over a thin shirt, not a jumper</h3>
      <ol>
        {steps.map((p) => (
          <li key={p.name}>
            <svg viewBox="30 8 140 254" aria-hidden="true">
              {p.art}
            </svg>
            <div>
              <h4>{p.name}</h4>
              <p>{p.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
