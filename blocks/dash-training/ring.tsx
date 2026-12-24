import s from "./dash-training.module.css";
import { type Exercise, kinds } from "./data";
import { useTween } from "./use-tween";

const C = 130;
const OUT = 118;
const IN = 74;
const SOFT = 7;

const at = (r: number, turn: number) => {
  const a = (turn - 0.25) * Math.PI * 2;
  return `${(C + Math.cos(a) * r).toFixed(2)} ${(C + Math.sin(a) * r).toFixed(2)}`;
};

/** A slice of the ring. Its own stroke, in the same colour, rounds the corners. */
function slice(from: number, to: number) {
  const pad = (r: number) => (SOFT + 2.5) / (r * Math.PI * 2);
  const [o, i] = [OUT - SOFT, IN + SOFT];
  const [a, b, c, d] = [from + pad(o), to - pad(o), to - pad(i), from + pad(i)];
  if (c <= d) return "";
  const big = to - from > 0.5 ? 1 : 0;
  return `M${at(o, a)}A${o} ${o} 0 ${big} 1 ${at(o, b)}L${at(i, c)}A${i} ${i} 0 ${big} 0 ${at(i, d)}Z`;
}

export function Ring({ list, done, ms }: { list: Exercise[]; done: string[]; ms: number }) {
  const sum = (l: Exercise[]) => l.reduce((n, e) => n + e.kcal, 0);
  const goal = sum(list);
  const plan = kinds.map((k) => sum(list.filter((e) => e.kind === k.id)));
  const burnt = kinds.map((k) => sum(list.filter((e) => e.kind === k.id && done.includes(e.id))));
  const v = useTween(
    [...plan.map((p) => p / goal), ...burnt.map((b, i) => (plan[i] ? b / plan[i] : 0)), ...burnt],
    ms,
  );
  const total = v[6] + v[7] + v[8];

  let from = 0;
  return (
    <>
      <div className={s.ring}>
        <svg viewBox={`0 0 ${C * 2} ${C * 2}`} aria-hidden="true">
          {kinds.map((k, i) => {
            const start = from;
            from += v[i];
            // A lone slice would close on itself.
            const end = Math.min(from, start + 0.9999);
            if (v[i] < 0.004) return null;
            const d = slice(start, end);
            const mid = (OUT + IN) / 2;
            const stop = start + (end - start) * Math.min(0.9999, v[3 + i]);
            return (
              <g key={k.id} data-kind={k.id}>
                <path d={d} className={s.trackSlice} strokeWidth={SOFT * 2} />
                {v[3 + i] > 0.002 && (
                  <>
                    <mask
                      id={`ring-${k.id}`}
                      maskUnits="userSpaceOnUse"
                      x="0"
                      y="0"
                      width="260"
                      height="260"
                    >
                      <path
                        d={`M${at(mid, start)}A${mid} ${mid} 0 ${stop - start > 0.5 ? 1 : 0} 1 ${at(mid, stop)}`}
                        fill="none"
                        stroke="#fff"
                        strokeWidth={OUT - IN + 6}
                      />
                    </mask>
                    <path
                      d={d}
                      className={s.slice}
                      strokeWidth={SOFT * 2}
                      mask={`url(#ring-${k.id})`}
                    />
                  </>
                )}
              </g>
            );
          })}
        </svg>
        <p>
          <strong>{Math.round(total)}</strong>
          <span>of {goal} kcal</span>
        </p>
      </div>
      <ul className={s.legend}>
        {kinds.map((k, i) => (
          <li key={k.id} data-kind={k.id}>
            <span>{Math.round(v[6 + i])} kcal</span>
            {k.label}
          </li>
        ))}
      </ul>
    </>
  );
}
