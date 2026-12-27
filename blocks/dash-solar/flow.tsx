import {
  BatteryCharging,
  Car,
  Droplets,
  House,
  type LucideIcon,
  UtilityPole,
  WashingMachine,
} from "lucide-react";
import s from "./dash-solar.module.css";
import { BATTERY, type Moment } from "./sun";

/*
 * The energy of one moment as ribbons: three sources on the left, six places on the right.
 * `parts` holds the kilowatts of every ribbon, source by source, in the order of `ends`.
 */
const sources = ["sun", "battery", "grid"] as const;
const ends: { id: string; name: string; Icon: LucideIcon }[] = [
  { id: "home", name: "Lights, stove", Icon: House },
  { id: "water", name: "Hot water", Icon: Droplets },
  { id: "wash", name: "Washing", Icon: WashingMachine },
  { id: "car", name: "Car", Icon: Car },
  { id: "store", name: "Battery", Icon: BatteryCharging },
  { id: "sold", name: "Sold to the grid", Icon: UtilityPole },
];
export const PARTS = sources.length * ends.length;

export function partsOf(m: Moment) {
  const uses = [m.use.home, m.use.water, m.use.wash, m.use.car];
  const need = uses.reduce((a, b) => a + b, 0);
  return [
    ...uses.map((kw) => (kw * m.direct) / need),
    m.charged,
    m.sold,
    ...uses.map((kw) => (kw * m.drawn) / need),
    0,
    0,
    ...uses.map((kw) => (kw * m.bought) / need),
    0,
    0,
  ];
}

const ROW = 100;
/** The first stretch is hidden behind the dial, so the light seems to come out of it. */
const WIDE = 440;
const BEND = 205;
const SCALE = 24;
const from = [300, 432, 535];
const n = (v: number) => Math.round(v * 10) / 10;

function ribbons(parts: number[]) {
  const right = ends.map((_, e) => {
    const all = sources.reduce((sum, _s, i) => sum + parts[i * ends.length + e], 0);
    return ROW * (e + 0.5) - (all * SCALE) / 2;
  });
  return sources.flatMap((source, i) => {
    const own = parts.slice(i * ends.length, (i + 1) * ends.length);
    let left = from[i] - (own.reduce((a, b) => a + b, 0) * SCALE) / 2;
    return own.flatMap((kw, e) => {
      const wide = kw * SCALE;
      const [a, b] = [left, right[e]];
      left += wide;
      right[e] += wide;
      if (kw < 0.02) return [];
      const mid = (WIDE + BEND) / 2;
      return {
        key: `${source}-${ends[e].id}`,
        source,
        d: `M0 ${n(a)}H${BEND}C${mid} ${n(a)} ${mid} ${n(b)} ${WIDE} ${n(b)}V${n(b + wide)}C${mid} ${n(b + wide)} ${mid} ${n(a + wide)} ${BEND} ${n(a + wide)}H0Z`,
      };
    });
  });
}

const kw = (v: number) => (v < 0.05 ? "0.0" : v.toFixed(1));

export function Flow({ parts, level }: { parts: number[]; level: number }) {
  const width = ends.length;
  const given = sources.map((_, i) =>
    parts.slice(i * width, (i + 1) * width).reduce((a, b) => a + b, 0),
  );
  const got = ends.map((_, e) => sources.reduce((sum, _s, i) => sum + parts[i * width + e], 0));
  const names = ["Roof", "Battery", "Grid"];
  return (
    <div className={s.flow}>
      <h2 className={s.hidden}>Right now</h2>
      <svg
        className={s.ribbons}
        viewBox={`0 0 ${WIDE} ${ROW * ends.length}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {ribbons(parts).map(({ key, d, source }) => (
          <path key={key} d={d} data-source={source} />
        ))}
      </svg>
      <ul className={s.sources}>
        {sources.map((source, i) => (
          <li
            key={source}
            data-on={given[i] >= 0.05}
            style={{
              top: `${n((from[i] + ((i ? 1 : -1) * given[i] * SCALE) / 2) / (ROW * 0.06))}%`,
            }}
          >
            <span>{names[i]}</span> <b>{kw(given[i])}</b> <small>kW</small>
          </li>
        ))}
      </ul>
      <ul className={s.ends}>
        {ends.map(({ id, name, Icon }, e) => (
          <li key={id} data-on={got[e] >= 0.05}>
            <i>
              <Icon aria-hidden="true" />
            </i>
            <span>
              {name}
              {id === "store" && <em>{Math.round((level / BATTERY) * 100)}% full</em>}
            </span>
            <b>
              {kw(got[e])} <small>kW</small>
            </b>
          </li>
        ))}
      </ul>
    </div>
  );
}
