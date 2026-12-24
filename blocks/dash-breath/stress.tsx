import s from "./dash-breath.module.css";
import type { Day } from "./data";

export type Reading = { t: number; v: number };

const LOW = 12;
const HIGH = 82;
/** Today the morning takes this much of the width, the breathing gets the rest. */
const NOW = 60;
const y = (v: number) => 100 - ((v - LOW) / (HIGH - LOW)) * 100;

const curve = (at: number[][]) =>
  at
    .map(([x, h], i) => {
      if (!i) return `M${x.toFixed(2)} ${h.toFixed(2)}`;
      const [px, ph] = at[i - 1];
      const [bx, bh] = at[i - 2] ?? at[i - 1];
      const [nx, nh] = at[i + 1] ?? at[i];
      const c = [px + (x - bx) / 6, ph + (h - bh) / 6, x - (nx - px) / 6, h - (nh - ph) / 6];
      return `C${c.map((v) => v.toFixed(2)).join(" ")} ${x.toFixed(2)} ${h.toFixed(2)}`;
    })
    .join("");

/** The line of the day. `log` is what the breathing added, `span` the seconds its share stands for. */
export function Stress({ day, log, span }: { day: Day; log: Reading[] | null; span: number }) {
  const wide = log ? NOW : 100;
  const n = day.stress.length - 1;
  const hours = day.stress.map((v, i) => [(i / n) * wide, y(v)]);
  const line = curve(hours);
  const after = (log ?? []).map((r) => [NOW + (r.t / span) * (100 - NOW), y(r.v)]);
  const tail = after.map(([x, h]) => `L${x.toFixed(2)} ${h.toFixed(2)}`).join("");
  const [ex, eh] = after[after.length - 1] ?? hours[n];
  const marks = day.stress
    .map((_, i) => ({ i, hour: day.from + i }))
    .filter(({ i }) => log || i % 3 === 0);

  return (
    <div className={s.chart} aria-hidden="true">
      <div className={s.plot}>
        {log && <i className={s.band} style={{ left: `${NOW}%` }} />}
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path className={s.under} d={`${line}${tail}L${ex.toFixed(2)} 100L0 100Z`} />
          {log && <path className={s.ahead} d={`M${ex.toFixed(2)} ${eh.toFixed(2)}H100`} />}
          <path className={s.line} d={`${line}${tail}`} />
        </svg>
        <i className={s.tip} style={{ left: `${ex}%`, top: `${eh}%` }} />
      </div>
      <div className={s.hours}>
        {marks.map(({ i, hour }) => (
          <span
            key={hour}
            style={
              !log && i === n ? { right: 0, transform: "none" } : { left: `${(i / n) * wide}%` }
            }
          >
            {hour}:00
          </span>
        ))}
        {log && <span className={s.last}>Your breathing</span>}
      </div>
    </div>
  );
}
