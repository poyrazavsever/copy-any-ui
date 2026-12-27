import { memo } from "react";
import s from "./dash-tides.module.css";
import { cord, hourX, type Layout, layouts, levelY, PEN, paperTop, pin, wheelAt } from "./geometry";
import { clock, height, MEAN, parts, type Span, share, spans, turns } from "./tide";

const signed = (cm: number) => `${cm < 0 ? "−" : "+"}${(Math.abs(cm) / 100).toFixed(2)}`;

const line = (l: Layout, base: number, f: (t: number) => number) => {
  let d = "";
  for (let q = 0; q <= 96; q++)
    d += `${q ? "L" : "M"}${hourX(l, q / 4)} ${levelY(l, f(base + q / 4))}`;
  return d;
};

const Paper = memo(function Paper({ l }: { l: Layout }) {
  const right = l.chart.x + l.chart.w;
  const step = l.id === "wide" ? 3 : 6;
  const hours = Array.from({ length: 24 / step + 1 }, (_, i) => i * step);
  return (
    <>
      {[0, 2, 4, 6].map((m) => (
        <g key={m}>
          <path className={s.grid} d={`M${l.chart.x} ${levelY(l, m)}H${right}`} />
          <text x={right + (l.id === "phone" ? 7 : 10)} y={levelY(l, m) + 5}>
            {m} m
          </text>
        </g>
      ))}
      {hours.map((h) => (
        <text
          key={h}
          x={hourX(l, h)}
          y={l.chart.base + l.font + 10}
          textAnchor={h === 0 ? "start" : h === 24 ? "end" : "middle"}
        >
          {String(h).padStart(2, "0")}
        </text>
      ))}
    </>
  );
});

const Wheels = memo(function Wheels({ l }: { l: Layout }) {
  return parts.map((p, i) => {
    const w = wheelAt(l, i);
    return (
      <g key={p.id}>
        <circle className={s.disc} cx={w.x} cy={w.y} r={w.r} />
        <circle className={s.track} cx={w.x} cy={w.y} r={w.crank} />
      </g>
    );
  });
});

type Props = {
  l: Layout;
  t: number;
  base: number;
  tod: number;
  day: number;
  need: number;
  cm: number[];
  alone: number | null;
  still: boolean;
};

export function Machine({ l, t, base, tod, day, need, cm, alone, still }: Props) {
  const h = height(t);
  const wave = line(l, base, height);
  const top = paperTop(l) - 20;
  const left = l.chart.x;
  const x = hourX(l, tod);
  const y = levelY(l, h);
  const needY = levelY(l, need);
  const id = `tides-${l.id}`;
  const open: Span[] = spans(need, base, base + 24);
  return (
    <svg className={s.svg} viewBox={`0 0 ${l.w} ${l.h}`} fontSize={l.font} aria-hidden="true">
      <defs>
        <clipPath id={`${id}-done`}>
          <rect x={left - 4} y="0" width={Math.max(0, x - left + 4)} height={l.h} />
        </clipPath>
        <clipPath id={`${id}-open`}>
          <rect x={left} y={top} width={l.chart.w} height={Math.max(0, needY - top)} />
        </clipPath>
      </defs>

      <Paper l={l} />
      <g clipPath={`url(#${id}-open)`}>
        {open.map((o) => (
          <rect
            key={Math.round(o.from * 100)}
            className={s.window}
            x={hourX(l, o.from - base)}
            y={top}
            width={hourX(l, o.to - base) - hourX(l, o.from - base)}
            height={l.h}
          />
        ))}
        <path className={s.water} d={`${wave}V${l.chart.base}H${left}Z`} />
      </g>
      <path className={s.need} d={`M${left} ${needY}H${left + l.chart.w}`} />
      {alone !== null && (
        <path className={s.alone} d={line(l, base, (v) => MEAN + share(parts[alone], v))} />
      )}
      <path className={s.ahead} d={wave} />
      <path className={s.done} d={wave} clipPath={`url(#${id}-done)`} />
      <g className={s.turns} data-still={still}>
        {turns(day * 24, day * 24 + 24).map((e) => {
          const ex = hourX(l, e.t - day * 24);
          const half = l.font * 1.4;
          /* The cord comes down to the pen; a time right behind it steps aside. */
          const hid = e.high && Math.abs(ex - x) < half + PEN + 3;
          return (
            <text
              key={Math.round(e.t * 60)}
              className={s.turn}
              data-hid={hid}
              x={Math.min(left + l.chart.w - half, Math.max(left + half, ex))}
              y={levelY(l, e.h) + (e.high ? -13 : l.font + 10)}
              textAnchor="middle"
            >
              {clock(e.t)}
            </text>
          );
        })}
      </g>

      <Wheels l={l} />
      {parts.map((p, i) => {
        const w = wheelAt(l, i);
        const at = pin(l, i, p, t);
        const big = i === 0;
        const lx = big ? l.x0 - l.r - 10 : w.x;
        const ly = big
          ? w.y + w.r + l.font * 0.9
          : w.up
            ? w.y - Math.max(w.r, w.crank + l.r) - l.font * 1.75
            : w.y + Math.max(w.r, w.crank + l.r) + l.font * 1.35;
        const reach = w.crank + 7;
        /* The spoke runs on to the rim, so that a small crank still shows how it turns. */
        const k = (w.r - 5) / w.crank;
        return (
          <g key={p.id} data-on={alone === i} className={s.wheel}>
            <circle className={s.pulley} cx={w.x} cy={at.y} r={l.r - 1.5} />
            <path
              className={s.arm}
              d={`M${w.x} ${w.y}L${w.x + (at.x - w.x) * k} ${w.y + (at.y - w.y) * k}`}
            />
            <path className={s.yoke} d={`M${w.x - reach} ${at.y}H${w.x + reach}`} />
            <circle className={s.hub} cx={w.x} cy={at.y} r="3" />
            <circle className={s.pin} cx={at.x} cy={at.y} r={l.id === "wide" ? 5 : 4} />
            <text x={lx} y={ly} textAnchor={big ? "end" : "middle"}>
              {p.name}
            </text>
            <text
              className={s.value}
              x={lx}
              y={ly + l.font * 1.2}
              textAnchor={big ? "end" : "middle"}
            >
              {signed(cm[i])}
            </text>
          </g>
        );
      })}

      <path className={s.cord} d={cord(l, t, tod, h)} />
      <circle className={s.stop} cx={l.x0 - l.r} cy={l.anchor} r="4" />
      {l.id !== "phone" && (
        <circle className={s.stop} cx={left + l.chart.w + 18} cy={l.rail} r="4" />
      )}
      <circle className={s.pen} cx={x} cy={y} r={PEN} />
    </svg>
  );
}

/** Places a control over a part of the drawing. */
export const over = (l: Layout, x: number, y: number, w: number, h: number) => ({
  left: `${(x / l.w) * 100}%`,
  top: `${(y / l.h) * 100}%`,
  width: `${(w / l.w) * 100}%`,
  height: `${(h / l.h) * 100}%`,
});
export { layouts, signed };
