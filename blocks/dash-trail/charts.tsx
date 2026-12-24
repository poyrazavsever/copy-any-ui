import { ChevronLeft, ChevronRight } from "lucide-react";
import { memo, type PointerEvent, type ReactNode } from "react";
import { clock, days, samples, thousands } from "./climb";
import s from "./dash-trail.module.css";

/** Heart rate falls into four zones, each on its own height. */
const zones = [
  { from: 0, name: "ice", top: 78 },
  { from: 106, name: "lime", top: 53 },
  { from: 134, name: "amber", top: 28 },
  { from: 153, name: "warm", top: 3 },
];
const zoneOf = (heart: number) => zones.findLastIndex((z) => heart >= z.from);

type Run = { from: number; to: number; zone: number };

function runs(hearts: number[]) {
  const list: Run[] = [];
  hearts.forEach((h, i) => {
    const zone = zoneOf(h);
    const last = list[list.length - 1];
    if (last?.zone === zone) last.to = i + 1;
    else list.push({ from: i, to: i + 1, zone });
  });
  return list;
}

function Figure({
  name,
  value,
  unit,
  note,
  count,
  children,
}: {
  name: string;
  value: string;
  unit: string;
  note: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <figure className={s.figure}>
      <figcaption>
        <span>
          <b>{name}</b>
          <span>{note}</span>
        </span>
        <strong>
          {value} <small>{unit}</small>
        </strong>
      </figcaption>
      <div className={s.plot} data-plot style={{ "--n": count } as React.CSSProperties}>
        {children}
        <span className={s.veil} />
        <span className={s.needle} />
      </div>
    </figure>
  );
}

/** The drawings only change with the day; the moment is a needle that slides over them. */
const Bars = memo(function Bars({ day }: { day: number }) {
  const { own } = days[day];
  const n = own.length;
  const most = 740;
  return (
    <>
      {own.map((p, i) => (
        <i
          // biome-ignore lint/suspicious/noArrayIndexKey: a bar keeps its place and changes height
          key={i}
          className={s.bar}
          style={{
            left: `${(i / n) * 100}%`,
            clipPath: `inset(${(100 - Math.max(3, (p.steps / most) * 100)).toFixed(1)}% 0 0 0 round 3px)`,
            transitionDelay: `${i * 5}ms`,
          }}
        />
      ))}
    </>
  );
});

const Dots = memo(function Dots({ day }: { day: number }) {
  const { own } = days[day];
  const n = own.length;
  return (
    <>
      {own.map((p, i) => (
        <i
          // biome-ignore lint/suspicious/noArrayIndexKey: a dot keeps its place and changes height
          key={i}
          className={s.dot}
          style={{ left: `${((i + 0.5) / n) * 100}%`, transitionDelay: `${i * 5}ms` }}
        >
          <i
            style={{
              transform: `translateY(${(100 - ((p.breath - 13) / 22) * 100).toFixed(1)}%)`,
              transitionDelay: `${i * 5}ms`,
            }}
          />
        </i>
      ))}
    </>
  );
});

const Beats = memo(function Beats({ day }: { day: number }) {
  const { own, name } = days[day];
  const n = own.length;
  const beats = runs(own.map((p) => p.heart));
  return (
    <div className={s.beats} key={name}>
      {beats.map((b, i) => {
        const next = beats[i + 1];
        const a = zones[b.zone].top;
        const c = next ? zones[next.zone].top : a;
        return (
          <span key={b.from}>
            <i
              className={s.beat}
              data-zone={zones[b.zone].name}
              style={{
                left: `${(b.from / n) * 100}%`,
                width: `${((b.to - b.from) / n) * 100}%`,
                top: `${a}%`,
              }}
            />
            {next && (
              <i
                className={s.joint}
                style={{
                  left: `${(b.to / n) * 100}%`,
                  top: `${Math.min(a, c) + 10}%`,
                  height: `${Math.abs(a - c)}%`,
                }}
              />
            )}
          </span>
        );
      })}
    </div>
  );
});

export function Charts({ now, scrub }: { now: number; scrub: (pos: number) => void }) {
  const here = samples[now];
  const day = days[here.day];
  const { own, first } = day;
  const n = own.length;

  const pull = (e: PointerEvent<HTMLDivElement>) => {
    if (e.type === "pointerdown") {
      if (!(e.target as Element).closest("[data-plot]")) return;
      e.currentTarget.setPointerCapture(e.pointerId);
    } else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = e.currentTarget.querySelector("[data-plot]")?.getBoundingClientRect();
    if (!box) return;
    const i = Math.floor(((e.clientX - box.left) / box.width) * n);
    scrub(first + Math.max(0, Math.min(n - 1, i)));
  };

  const hours = own.flatMap((p, i) =>
    p.time % 120 === 0 && i > 1 && i < n - 3 ? [{ i, label: clock(p.time) }] : [],
  );

  return (
    <section className={s.charts} aria-labelledby="trail-day">
      <div className={s.pager}>
        <h2 id="trail-day">
          {day.name} <span>{day.date}</span>
        </h2>
        <button
          type="button"
          aria-label="Day before"
          disabled={here.day === 0}
          onClick={() => scrub(days[here.day - 1].first)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Day after"
          disabled={here.day === 2}
          onClick={() => scrub(days[here.day + 1].first)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>

      <div className={s.stack} onPointerDown={pull} onPointerMove={pull}>
        <Figure
          name="Steps"
          note={`${thousands(day.steps)} that day`}
          value={String(here.steps)}
          unit="in 10 min"
          count={n}
        >
          <Bars day={here.day} />
        </Figure>

        <Figure
          name="Breathing"
          note={`${day.breath} on average`}
          value={String(here.breath)}
          unit="a minute"
          count={n}
        >
          <Dots day={here.day} />
        </Figure>

        <Figure
          name="Heart"
          note={`${day.heart} on average`}
          value={String(here.heart)}
          unit="bpm"
          count={n}
        >
          <Beats day={here.day} />
        </Figure>
        <ul className={s.hours} aria-hidden="true">
          {hours.map((h) => (
            <li key={h.label} style={{ left: `${((h.i + 0.5) / n) * 100}%` }}>
              {h.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
