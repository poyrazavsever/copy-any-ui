import { type KeyboardEvent, type PointerEvent, useEffect, useMemo, useRef } from "react";
import s from "./dash-visitors.module.css";
import { count, type Point, type SourceId, sources } from "./data";

/** The bands are drawn through so many places, whatever they show, so any shape can turn into any other. */
const N = 145;
const WIDE = 1440;
const HIGH = 400;

type Shape = number[][];

/** How steep the line is at a value. Flat at every top and bottom, so it never swings past a number. */
const slope = (v: number[], i: number) => {
  const a = v[i] - (v[i - 1] ?? v[i]);
  const b = (v[i + 1] ?? v[i]) - v[i];
  return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
};
/** A soft line through the values, read at a place from 0 to 1. */
const read = (v: number[], at: number) => {
  const x = at * v.length - 0.5;
  const i = Math.max(0, Math.min(v.length - 2, Math.floor(x)));
  const t = Math.max(0, Math.min(1, x - i));
  const u = 1 - t;
  return (
    v[i] * (1 + 2 * t) * u * u +
    slope(v, i) * t * u * u +
    v[i + 1] * (3 - 2 * t) * t * t -
    slope(v, i + 1) * t * t * u
  );
};

/** Four bands and the time before, each as heights from 0 to 1. */
const shapeOf = (points: Point[], source: SourceId | null, compare: boolean): Shape => {
  const now = points.map((p) =>
    count(p.cells).map((n, k) => (!source || sources[k].id === source ? n : 0)),
  );
  const old = points.map((p) =>
    count(p.before).reduce((a, n, k) => a + (!source || sources[k].id === source ? n : 0), 0),
  );
  const top = Math.max(
    1,
    ...now.map((by) => by.reduce((a, b) => a + b, 0)),
    ...(compare ? old : []),
  );
  const past = points.filter((p) => p.open).length;
  const end = past / points.length;
  const places = Array.from({ length: N }, (_, i) => i / (N - 1));
  const bands = sources.map((_, k) => {
    // Up to now there are numbers, after it there is nothing yet.
    const values = now.map((by, i) => by[k] || (i >= past ? now[past - 1][k] : 0));
    return places.map((x) => (x <= end + 0.0001 ? read(values, x) / top : 0));
  });
  return [...bands, places.map((x) => read(old, x) / top)];
};

const y = (v: number) => (HIGH - v * (HIGH - 10)).toFixed(1);
const x = (i: number) => ((i / (N - 1)) * WIDE).toFixed(1);
/** The outlines of the four bands, one on top of the other, and the line of the time before. */
const paths = (shape: Shape): string[] => {
  const floor = new Array<number>(N).fill(0);
  const out = sources.map((_, k) => {
    const low = [...floor];
    for (let i = 0; i < N; i++) floor[i] += shape[k][i];
    const up = floor.map((v, i) => `${x(i)} ${y(v)}`).join("L");
    const down = low
      .map((v, i) => `${x(i)} ${y(v)}`)
      .reverse()
      .join("L");
    return `M${up}L${down}Z`;
  });
  const past = `M${shape[4].map((v, i) => `${x(i)} ${y(v)}`).join("L")}`;
  out.push(past, past);
  return out;
};

export function Chart({
  points,
  source,
  compare,
  at,
  value,
  onAt,
}: {
  points: Point[];
  source: SourceId | null;
  compare: boolean;
  /** The chosen hour or day, or null for all of them. */
  at: number | null;
  /** What the chosen place says, in words. */
  value: string;
  onAt: (at: number | null) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const lines = useRef<(SVGPathElement | null)[]>([]);
  const goal = useMemo(() => shapeOf(points, source, compare), [points, source, compare]);
  const now = useRef(goal);
  const first = useRef(paths(goal));
  const last = points.filter((p) => p.open).length - 1;

  // The bands flow from the shape they have, also half-way, into the next one.
  useEffect(() => {
    if (now.current === goal) return;
    const from = now.current;
    const draw = (shape: Shape) => {
      now.current = shape;
      paths(shape).forEach((d, i) => {
        lines.current[i]?.setAttribute("d", d);
      });
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(goal);
      return;
    }
    let frame = 0;
    const begin = performance.now();
    const step = (time: number) => {
      const t = Math.min(1, Math.max(0, (time - begin) / 900));
      // The left side goes first, like a wave that runs through.
      draw(
        t === 1
          ? goal
          : goal.map((line, k) =>
              line.map((v, i) => {
                const p = Math.min(1, Math.max(0, t * 1.45 - (i / N) * 0.45));
                const e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
                return from[k][i] + (v - from[k][i]) * e;
              }),
            ),
      );
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [goal]);

  const scrub = (e: PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const i = Math.floor(((e.clientX - r.left) / r.width) * points.length);
    onAt(Math.min(last, Math.max(0, i)));
  };
  const keys = (e: KeyboardEvent) => {
    const from = at ?? last;
    const to = {
      ArrowRight: at === null ? 0 : from + 1,
      ArrowUp: from + 1,
      ArrowLeft: at === null ? last : from - 1,
      ArrowDown: from - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (e.key === "Escape") onAt(null);
    else if (to === undefined) return;
    else onAt(Math.min(last, Math.max(0, to)));
    e.preventDefault();
  };
  const place = at === null ? 0 : (at + 0.5) / points.length;

  return (
    <div className={s.chart}>
      <div
        ref={box}
        className={s.bands}
        role="slider"
        tabIndex={0}
        aria-label="Time"
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={at ?? last}
        aria-valuetext={value}
        onPointerDown={scrub}
        onPointerMove={(e) => (e.pointerType === "mouse" || e.buttons > 0) && scrub(e)}
        onKeyDown={keys}
      >
        <svg viewBox={`0 0 ${WIDE} ${HIGH}`} preserveAspectRatio="none" aria-hidden="true">
          {sources.map((b, i) => (
            <path
              key={b.id}
              ref={(el) => {
                lines.current[i] = el;
              }}
              data-source={b.id}
              d={first.current[i]}
            />
          ))}
          {/* The time before: a dashed line with a dark one under it, to be seen on every band. */}
          {[4, 5].map((i) => (
            <path
              key={i}
              ref={(el) => {
                lines.current[i] = el;
              }}
              className={s.before}
              data-under={i === 4}
              data-on={compare}
              d={first.current[i]}
            />
          ))}
        </svg>
        {at !== null && (
          <div
            className={s.mark}
            style={{ "--at": place, "--one": 1 / points.length } as React.CSSProperties}
          >
            <b>{points[at].name}</b>
          </div>
        )}
      </div>
      <ol
        className={s.ticks}
        aria-hidden="true"
        data-many={points.length > 24 ? "days" : points.length > 7 ? "hours" : undefined}
      >
        {points.map((p, i) => (
          <li key={p.long} data-on={i === at} data-open={p.open}>
            {points.length === 24 ? i : p.name}
          </li>
        ))}
      </ol>
    </div>
  );
}
