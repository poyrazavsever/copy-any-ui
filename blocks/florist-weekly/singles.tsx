"use client";

import { Minus, Plus } from "lucide-react";
import s from "./florist-weekly.module.css";
import { Head } from "./flowers";
import { pounds, type SingleId, singles } from "./fridays";
import { useOrder } from "./order";

/** Heads of each bunch, back row first. The number drawn is the number sold. */
const heads: Record<SingleId, [number, number][]> = {
  tulip: [
    [112, 124],
    [160, 104],
    [208, 124],
    [78, 162],
    [136, 158],
    [186, 158],
    [242, 162],
    [112, 204],
    [210, 204],
  ],
  ranunculus: [
    [112, 86],
    [206, 82],
    [66, 156],
    [160, 142],
    [254, 154],
    [114, 214],
    [208, 212],
  ],
  allium: [
    [158, 46],
    [84, 88],
    [236, 84],
    [122, 160],
    [204, 164],
  ],
  daisy: [
    [116, 66],
    [200, 60],
    [56, 122],
    [152, 124],
    [246, 112],
    [96, 176],
    [200, 170],
    [270, 178],
    [50, 224],
    [146, 226],
    [238, 232],
  ],
};
const scale: Record<SingleId, number> = {
  tulip: 0.86,
  ranunculus: 0.86,
  allium: 0.95,
  daisy: 0.86,
};

const stalk = (x: number, y: number) =>
  `M${(160 + (x - 160) * 0.22).toFixed(1)} 300Q${160 + (x - 160) * 0.5} ${(y + 300) / 2} ${x} ${y}`;

export function Singles() {
  const { extras, setExtra, sum } = useOrder();
  return (
    <section className={s.singles} id="singles" aria-labelledby="fw-singles-title">
      <h2 id="fw-singles-title">Just one bunch, just this once</h2>
      <ul className={s.shelf} data-mood="Shelf">
        {singles.map((x) => (
          <li key={x.id}>
            <svg className={s.jarred} viewBox="0 0 320 420" aria-hidden="true">
              <path d={heads[x.id].map(([hx, hy]) => stalk(hx, hy)).join("")} className={s.stem} />
              {heads[x.id].map(([hx, hy]) => (
                <g
                  key={`${hx}-${hy}`}
                  transform={`translate(${hx} ${hy}) rotate(${((hx - 160) * 0.22).toFixed(1)}) scale(${scale[x.id]})`}
                >
                  <Head flower={x.id} />
                </g>
              ))}
              <path
                className={s.jar}
                d="M108 284H212V304C232 318 236 336 236 356V420H84V356C84 336 88 318 108 304Z"
              />
            </svg>
            <div>
              <h3>{x.name}</h3>
              <p>{x.note}</p>
              <p className={s.price}>{pounds(x.price)}</p>
              <div className={s.stepper}>
                {extras[x.id] > 0 && (
                  <>
                    <button
                      type="button"
                      aria-label={`One less: ${x.name}`}
                      onClick={() => setExtra(x.id, extras[x.id] - 1)}
                    >
                      <Minus aria-hidden="true" />
                    </button>
                    <output>{extras[x.id]}</output>
                  </>
                )}
                <button
                  type="button"
                  aria-label={`Add ${x.name}`}
                  disabled={extras[x.id] >= 9}
                  onClick={() => setExtra(x.id, extras[x.id] + 1)}
                >
                  <Plus aria-hidden="true" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <p className={s.shelfNote} aria-live="polite">
        {sum.singlesCount
          ? `${sum.singlesCount} on the van, ${pounds(sum.singlesSum)}. ${sum.singlesCount === 1 ? "It comes" : "They come"} on ${sum.first}.`
          : "They travel with your first delivery, or alone if you want nothing else."}
      </p>
    </section>
  );
}
