import type { CSSProperties } from "react";
import s from "./dash-stockroom.module.css";
import { allBays, type Item, inBay, isLow, level } from "./data";
import { corner, door, front, line, metres, size, tall, wide } from "./walk";

type Props = {
  items: Item[];
  stops: string[];
  numbered: boolean;
  chosen: string;
  hint: string | null;
  onlyLow: boolean;
  onPick: (bay: string) => void;
};

const share = (n: number, of: number) => `${(n / of) * 100}%`;

/** Places a thing in both rooms at once, the style sheet takes the one that fits the screen. */
function place(bay: string): CSSProperties {
  const w = corner(bay, wide);
  const t = corner(bay, tall);
  const ws = size(wide);
  const ts = size(tall);
  return {
    "--wx": share(w.along, ws.along),
    "--wy": share(w.across, ws.across),
    "--ww": share(wide.bay, ws.along),
    "--wh": share(wide.rack, ws.across),
    "--tx": share(t.across, ts.across),
    "--ty": share(ts.along - t.along - tall.bay, ts.along),
    "--tw": share(tall.rack, ts.across),
    "--th": share(tall.bay, ts.along),
  } as CSSProperties;
}

export function Plan({ items, stops, numbered, chosen, hint, onlyLow, onPick }: Props) {
  const time = Math.min(2200, 650 + metres(stops) * 26);
  return (
    <div className={s.plan} data-low={onlyLow} style={{ "--time": `${time}ms` } as CSSProperties}>
      <Floor standing={false} stops={stops} numbered={numbered} />
      <Floor standing stops={stops} numbered={numbered} />
      <ul aria-label="Bays of the stockroom">
        {allBays.map((bay) => {
          const here = inBay(items, bay);
          const low = here.some(isLow);
          return (
            <li key={bay} style={place(bay)} data-up={stops.includes(bay)}>
              <button
                type="button"
                data-level={level(here)}
                data-dim={onlyLow && !low}
                data-hint={hint === bay}
                aria-pressed={chosen === bay}
                aria-label={`Bay ${bay}, ${here.length ? here.map((i) => `${i.count} ${i.name}`).join(", ") : "empty"}${low ? ", low" : ""}`}
                onClick={() => onPick(bay)}
              >
                <b>{bay}</b>
                {low && (
                  <span className={s.low}>
                    <i>low</i>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Floor({
  standing,
  stops,
  numbered,
}: {
  standing: boolean;
  stops: string[];
  numbered: boolean;
}) {
  const room = standing ? tall : wide;
  const { along, across } = size(room);
  const [w, h] = standing ? [across, along] : [along, across];
  const at = (p: { along: number; across: number }) =>
    standing ? { x: p.across, y: along - p.along } : { x: p.along, y: p.across };
  const way = line(stops, room, standing);
  const gate = at(door(room));
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={standing ? s.tall : s.wide}
      aria-hidden="true"
      key={way}
    >
      {standing ? (
        <path className={s.gate} d={`M${gate.x - 15} ${h}h30`} />
      ) : (
        <path className={s.gate} d={`M0 ${gate.y - 34}v68`} />
      )}
      <path className={s.way} d={way} pathLength={1} />
      {stops.map((bay, i) => {
        const p = at(front(bay, room));
        const part = metres(stops.slice(0, i + 1)) / Math.max(1, metres(stops));
        return (
          <g
            key={bay}
            className={s.stop}
            style={{ "--part": part } as CSSProperties}
            transform={`translate(${p.x} ${p.y})`}
          >
            <circle r={numbered ? (standing ? 10 : 15) : standing ? 4.5 : 7} />
            {numbered && (
              <text y={standing ? 4.5 : 6} fontSize={standing ? 13 : 17}>
                {i + 1}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
