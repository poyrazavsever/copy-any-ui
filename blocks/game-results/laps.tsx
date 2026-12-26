import s from "./game-results.module.css";
import { best, clock, fastest, LAPS, order, seconds, total } from "./race";

const laps = Array.from({ length: LAPS }, (_, i) => i);

export function LapTable() {
  return (
    // biome-ignore lint/a11y/useSemanticElements: it only has to scroll sideways on small phones
    // biome-ignore lint/a11y/noNoninteractiveTabindex: the keyboard has to reach the scrolling
    <div className={s.laps} tabIndex={0} role="region" aria-label="Lap times">
      <table>
        <thead>
          <tr>
            <th scope="col">Driver</th>
            {laps.map((i) => (
              <th key={i} scope="col">
                <span>Lap </span>
                {i + 1}
              </th>
            ))}
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {order.map((d) => (
            <tr key={d.id} data-you={d.you ? "" : undefined}>
              <th scope="row" aria-label={d.name}>
                <i style={{ background: d.colour }} />
                {d.initials}
              </th>
              {laps.map((i) => (
                <td
                  key={i}
                  data-best={
                    d.laps[i] === fastest ? "race" : d.laps[i] === best(d) ? "own" : undefined
                  }
                >
                  {seconds(d.laps[i])}
                </td>
              ))}
              <td>{clock(total(d)).slice(0, -1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        <span>
          <i data-best="race" /> Fastest lap of the race
        </span>
        <span>
          <i data-best="own" /> Own best lap
        </span>
      </p>
    </div>
  );
}
