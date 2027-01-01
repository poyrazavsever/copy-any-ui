import { CITIES, CLOSES, clock, ENDS, OPENS, share } from "./data";
import s from "./flight-results.module.css";
import type { Search } from "./search";

const HOURS = Array.from({ length: 20 }, (_, i) => OPENS + i * 60);
const GAP = 120;

/** One day, read on both clocks. Its two handles are the time filter. */
export function Axis({ search }: { search: Search }) {
  const { filter, change, way } = search;
  const [from, to] = ENDS[way];
  const tell = (city: "CPH" | "LIS", time: number) => Math.floor((time - CITIES[city].behind) / 60);

  return (
    <div className={s.axis}>
      <div aria-hidden="true" className={s.clocks}>
        <span>{CITIES[from].name}</span>
        <span>{CITIES[to].name}</span>
      </div>
      <div className={s.scale}>
        <div aria-hidden="true">
          {HOURS.map((h, i) => (
            <span
              className={s.hour}
              data-odd={i % 2 > 0 || undefined}
              key={h}
              style={{ left: share(h) }}
            >
              <b>{tell(from as "CPH", h)}</b>
              <b>{tell(to as "CPH", h)}</b>
            </span>
          ))}
          <span className={s.tag} style={{ left: share(filter.after) }}>
            {clock(filter.after, from)}
          </span>
          <span className={s.tag} style={{ left: share(filter.before) }}>
            {clock(filter.before, to)}
          </span>
        </div>
        <input
          aria-label={`Leave ${CITIES[from].name} after`}
          aria-valuetext={clock(filter.after, from)}
          max={CLOSES}
          min={OPENS}
          onChange={(e) =>
            change({
              after: Math.min(Number(e.target.value), filter.before - GAP),
            })
          }
          step={15}
          type="range"
          value={filter.after}
        />
        <input
          aria-label={`Land in ${CITIES[to].name} before`}
          aria-valuetext={clock(filter.before, to)}
          max={CLOSES}
          min={OPENS}
          onChange={(e) =>
            change({
              before: Math.max(Number(e.target.value), filter.after + GAP),
            })
          }
          step={15}
          type="range"
          value={filter.before}
        />
      </div>
    </div>
  );
}
