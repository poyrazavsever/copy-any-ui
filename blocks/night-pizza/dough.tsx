import s from "./night-pizza.module.css";

/** Side views on one table line, all at the same scale. */
const STEPS = [
  {
    key: "mix",
    hour: "Hour 0",
    name: "Mix",
    text: "Flour, water, salt and very little yeast. Ten minutes in the mixer, then a towel over it.",
    shape:
      "M62 160C40 130 66 104 88 108C98 78 140 74 156 94C186 84 214 110 204 132C214 146 210 156 204 160Z",
  },
  {
    key: "ball",
    hour: "Hour 2",
    name: "Ball",
    text: "Cut, weighed and rolled tight, so every ball keeps its shape in the crate.",
    shape: "M78 160C54 124 84 84 130 84C176 84 206 124 182 160Z",
  },
  {
    key: "cold",
    hour: "Hour 3 to 45",
    name: "Wait",
    text: "In the fridge at 4 °C. The yeast works slowly and the flavour catches up.",
    shape: "M36 160C4 112 62 58 130 58C198 58 256 112 224 160Z",
  },
  {
    key: "stretch",
    hour: "Hour 48",
    name: "Stretch",
    text: "Three hours to warm up, then pulled by hand, never rolled. The edge keeps its air.",
    shape:
      "M8 160C-6 160 -4 134 22 134C46 134 66 145 130 145C194 145 214 134 238 134C264 134 266 160 252 160Z",
  },
];

export function Dough() {
  return (
    <section className={s.dough} id="dough" aria-labelledby="dough-title">
      <h2 id="dough-title">48 hours, mostly waiting</h2>
      <ol className={s.steps}>
        {STEPS.map((step) => (
          <li key={step.key}>
            <svg viewBox="0 50 260 110" aria-hidden="true">
              <path d={step.shape} />
            </svg>
            <h3>{step.name}</h3>
            <p>
              <b>{step.hour}</b>
            </p>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
