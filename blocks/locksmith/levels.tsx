import s from "./locksmith.module.css";
import { NEW_LOCK } from "./rules";

const BOW = "M32 2A30 30 0 1 1 32 62A30 30 0 1 1 32 2ZM18 24A8 8 0 1 0 18 40A8 8 0 1 0 18 24Z";

const LEVELS = [
  {
    name: "One",
    price: NEW_LOCK,
    blade: "M58 20H196L206 30L194 44H182L174 34L164 44H150L142 37L130 44H116L108 32L98 44H58Z",
  },
  {
    name: "Two",
    price: 85,
    blade:
      "M58 20H196L206 30L196 44H188L181 30L173 41L164 33L156 44H146L138 28L129 44H120L112 35L103 44H58Z",
  },
  {
    name: "Three",
    price: 130,
    blade: "M58 18H198Q206 18 206 26V38Q206 46 198 46H58Z",
    dots: [88, 108, 128, 148, 168, 188],
  },
];

const ROWS: [string, string, string, string][] = [
  [
    "Right for",
    "Flats behind a locked main door",
    "Doors with a security handle",
    "Any door on the street",
  ],
  ["Star rating", "None", "One star", "Three stars"],
  ["Picking and drilling", "Basic", "Tested", "Tested"],
  ["Snapping the cylinder", "Not tested", "Not tested", "Tested"],
  ["Copying a key", "Any key shop", "Any key shop", "Only with your card"],
  ["Keys in the box", "3", "5", "5"],
];

export function Levels() {
  return (
    <section className={s.levels} id="locks" aria-labelledby="levels-title">
      <h2 id="levels-title">Three locks on the van</h2>
      <p>
        No lock stops everybody. A better one costs them time and noise. Prices include fitting. If
        your key is lost, level one is already in your price and you pay only the difference.
      </p>
      <table>
        <thead>
          <tr>
            <td />
            {LEVELS.map(({ name, price, blade, dots }) => (
              <th key={name} scope="col">
                <svg viewBox="0 0 210 64" aria-hidden="true">
                  <path fillRule="evenodd" d={BOW} />
                  <path d={blade} />
                  {dots?.map((x, i) => (
                    <circle key={x} cx={x} cy={i % 2 ? 38 : 26} r={3.8} />
                  ))}
                </svg>
                <span>Level {name.toLowerCase()}</span>
                <b>£{price}</b>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([label, ...cells]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {LEVELS.map(({ name }, i) => (
                <td key={name}>{cells[i]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
