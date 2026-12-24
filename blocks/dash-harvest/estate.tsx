"use client";

import { Check, Package } from "lucide-react";
import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";
import s from "./dash-harvest.module.css";
import { blend, clock, DAY, gardens, type Lot, lots, saying, stage, weather } from "./data";
import { hillside } from "./light";
import { Radar } from "./radar";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const spot = (hour: number) => {
  const a = Math.PI * (1 - (hour - DAY.from) / (DAY.to - DAY.from));
  return { x: 0.5 + Math.cos(a) / 2, y: 1 - Math.sin(a) };
};
const pct = (v: number) => `${(v * 100).toFixed(3)}%`;
const sum = (list: Lot[]) => list.reduce((n, l) => n + l.made, 0);

/** Three leaves that lose their colour and roll up as the lot is worked. */
function Leaf({ lot, at }: { lot: Lot; at: number }) {
  const w = 6.6 - at * 3.4;
  const bow = at * 4.6;
  const d = `M0 14C${-w - bow * 0.2} 6 ${-w + bow} -5 0 -14C${w + bow} -5 ${w - bow * 0.2} 6 0 14Z`;
  return (
    <svg className={s.leaf} viewBox="0 0 44 44" aria-hidden="true" fill={blend(lot.leaf, at)}>
      <path d={d} transform={`translate(${14 + at * 9} ${24 - at * 7}) rotate(${-38 - at * 30})`} />
      <path d={d} transform={`translate(${30 - at * 6} ${24 + at * 5}) rotate(${38 - at * 92})`} />
      <path d={d} transform={`translate(${22 - at * 3} ${20 + at * 4}) rotate(${at * -84})`} />
    </svg>
  );
}

export function Estate() {
  const [hour, setHour] = useState(DAY.now);
  const [garden, setGarden] = useState("all");
  const [picked, setPicked] = useState(lots[0].id);
  const [packed, setPacked] = useState<string[]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const arc = useRef<HTMLDivElement>(null);
  const m = useRef({
    hour: DAY.now,
    goal: DAY.now,
    pace: 9,
    held: false,
    view: [0.5, 0.4, 1.02] as [number, number, number],
    aim: [0.5, 0.4, 1.02] as [number, number, number],
  });
  const wake = useRef(() => {});

  const shown = garden === "all" ? lots : lots.filter((l) => l.garden === garden);
  const lot = shown.find((l) => l.id === picked) ?? shown[0];
  const ready = lots.filter((l) => stage(l, hour).at === 1);
  const air = weather(hour);
  const sun = spot(hour);
  const tasted = hour >= lot.cup;

  /* ---------- the hour eases to where the sun was put, the hillside follows ---------- */

  useEffect(() => {
    const k = m.current;
    const board = canvas.current;
    const img = photo.current;
    if (!board || !img) return;
    const still = calm();
    let scene: ReturnType<typeof hillside>;
    let frame = 0;
    let last = 0;
    let time = 40;
    let gone = false;
    let top = 0;

    const paint = () => {
      const box = arc.current?.getBoundingClientRect();
      if (!scene || !box) return;
      const p = spot(k.hour);
      scene.draw({
        hour: k.hour,
        time,
        sun: [box.left + p.x * box.width, box.top + p.y * box.height],
        view: k.view,
        top,
      });
    };
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now - 16)) / 1000);
      last = now;
      if (!still) time += dt;
      const gap = k.goal - k.hour;
      if (gap) {
        k.hour =
          still || Math.abs(gap) < 0.002 ? k.goal : k.hour + gap * (1 - Math.exp(-dt * k.pace));
        setHour(k.hour);
      }
      k.view = k.view.map((v, i) =>
        still ? k.aim[i] : v + (k.aim[i] - v) * (1 - Math.exp(-dt * 1.7)),
      ) as [number, number, number];
      paint();
      frame = still && k.hour === k.goal ? 0 : requestAnimationFrame(step);
    };
    const start = () => {
      if (!frame && !document.hidden) {
        last = 0;
        frame = requestAnimationFrame(step);
      }
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const turn = () => (document.hidden ? stop() : start());
    wake.current = start;

    const size = new ResizeObserver(() => {
      top = (arc.current?.getBoundingClientRect().top ?? 0) + scrollY;
      scene?.size(board.clientWidth, board.clientHeight);
      paint();
    });
    const begin = () => {
      if (gone) return;
      scene = hillside(board, img);
      if (scene) {
        scene.size(board.clientWidth, board.clientHeight);
        board.dataset.on = "yes";
        size.observe(board);
      }
      paint();
      start();
    };
    // The first thing you see is an hour of morning going by.
    if (!still && !k.held) {
      k.hour = 5.7;
      k.pace = 1.9;
    }
    if (img.complete && img.naturalWidth) begin();
    else img.addEventListener("load", begin, { once: true });
    start();
    document.addEventListener("visibilitychange", turn);
    if (still) addEventListener("scroll", start, { passive: true });
    return () => {
      gone = true;
      stop();
      size.disconnect();
      document.removeEventListener("visibilitychange", turn);
      removeEventListener("scroll", start);
    };
  }, []);

  const go = (to: number, pace = 9) => {
    const k = m.current;
    k.goal = clamp(to, DAY.from, DAY.to);
    k.pace = pace;
    wake.current();
  };

  const follow = (e: ReactPointerEvent) => {
    const box = arc.current?.getBoundingClientRect();
    if (!box) return;
    const nx = (e.clientX - box.left) / box.width - 0.5;
    const ny = Math.max(0, box.bottom - e.clientY) / box.height / 2;
    const a = ny === 0 ? (nx < 0 ? Math.PI : 0) : Math.atan2(ny, nx);
    go(DAY.from + (1 - a / Math.PI) * (DAY.to - DAY.from), 14);
  };

  const choose = (id: string) => {
    setGarden(id);
    m.current.aim = gardens.find((g) => g.id === id)?.view ?? [0.5, 0.4, 1.02];
    wake.current();
  };

  return (
    <>
      <div className={s.land} aria-hidden="true">
        {/* biome-ignore lint/performance/noImgElement: static block */}
        <img
          ref={photo}
          src="/blocks/dash-harvest/hills.webp"
          width={1600}
          height={1067}
          alt=""
        />
        <canvas ref={canvas} />
      </div>

      <div className={s.page}>
        <aside className={s.rail} aria-label="Gardens">
          <p className={s.brand}>
            <svg viewBox="0 0 28 28" aria-hidden="true">
              <path d="M3 21c5-9 9-9 11 0M14 21C16 9 20 6 25 21" />
              <circle cx="9" cy="7" r="2.6" />
            </svg>
            Caldermist
          </p>
          <fieldset className={s.gardens} aria-label="Show lots from">
            <button type="button" aria-pressed={garden === "all"} onClick={() => choose("all")}>
              <span>All gardens</span>
              <small>
                {lots.length} lots, {sum(lots)} kg
              </small>
            </button>
            {gardens.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={garden === g.id}
                onClick={() => choose(g.id)}
              >
                <span>{g.name}</span>
                <small>
                  {g.height}, {sum(lots.filter((l) => l.garden === g.id))} kg
                </small>
              </button>
            ))}
          </fieldset>
          <dl className={s.air}>
            <div>
              <dt>Air</dt>
              <dd>{air.degrees} °C</dd>
            </div>
            <div>
              <dt>Humidity</dt>
              <dd>{air.damp}%</dd>
            </div>
            <div>
              <dt>Made tea</dt>
              <dd>
                {sum(ready)} of {sum(lots)} kg
              </dd>
            </div>
          </dl>
          <p className={s.me}>
            <span aria-hidden="true">IM</span>
            <b>Ilse Moran</b>
            <small>Factory manager</small>
          </p>
        </aside>

        <section className={s.sky} aria-label="Time of day">
          <header>
            <h1>Thursday’s harvest</h1>
            <p>{saying(hour)}</p>
          </header>
          <p className={s.time} aria-hidden="true">
            {clock(hour)}
          </p>
          <div
            className={s.arc}
            ref={arc}
            onPointerDown={(e) => {
              if (e.button) return;
              m.current.held = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              follow(e);
            }}
            onPointerMove={(e) => m.current.held && follow(e)}
            onPointerUp={() => {
              m.current.held = false;
            }}
            onPointerCancel={() => {
              m.current.held = false;
            }}
          >
            <svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 100A100 100 0 0 1 200 100" />
              <path
                d={`M0 100A100 100 0 0 1 ${(sun.x * 200).toFixed(2)} ${(sun.y * 100).toFixed(2)}`}
              />
            </svg>
            <div
              className={s.sun}
              role="slider"
              tabIndex={0}
              aria-label="Time of day"
              aria-valuemin={DAY.from}
              aria-valuemax={DAY.to}
              aria-valuenow={Math.round(hour * 4) / 4}
              aria-valuetext={`${clock(hour)}. ${saying(hour)}`}
              style={{ left: pct(sun.x), top: pct(sun.y) }}
              onKeyDown={(e) => {
                const by = {
                  ArrowRight: 0.25,
                  ArrowUp: 0.25,
                  ArrowLeft: -0.25,
                  ArrowDown: -0.25,
                  PageUp: 1,
                  PageDown: -1,
                }[e.key];
                if (by) go(m.current.goal + by);
                else if (e.key === "Home") go(DAY.from, 4);
                else if (e.key === "End") go(DAY.to, 4);
                else return;
                e.preventDefault();
              }}
            >
              <span />
            </div>
          </div>
        </section>

        <section className={s.lots} aria-labelledby="lots">
          <div className={s.head}>
            <h2 id="lots">Lots in the factory</h2>
            <p>
              {shown.filter((l) => ready.includes(l)).length} of {shown.length} ready
            </p>
          </div>
          <ul>
            {shown.map((l) => {
              const now = stage(l, hour);
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    className={s.lot}
                    aria-pressed={l.id === lot.id}
                    onClick={() => setPicked(l.id)}
                  >
                    <Leaf lot={l} at={now.at} />
                    <span className={s.name}>
                      <b>{l.name}</b>
                      <small>{gardens.find((g) => g.id === l.garden)?.name}</small>
                    </span>
                    <span className={s.stage}>
                      <small>{now.name}</small>
                      <i aria-hidden="true">
                        <i
                          style={{
                            transform: `scaleX(${now.at})`,
                            background: blend(l.leaf, now.at),
                          }}
                        />
                      </i>
                    </span>
                    <span className={s.kilos}>{l.made} kg</span>
                    <span className={s.score} data-on={hour >= l.cup || undefined}>
                      {hour >= l.cup ? (
                        <b>{l.taste.reduce((a, b) => a + b)}</b>
                      ) : (
                        <small>{l.cup > 24 ? "Friday" : clock(l.cup)}</small>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={s.taste} aria-labelledby="taste">
          <div className={s.head}>
            <h2 id="taste">{lot.name}</h2>
            <p>{lot.id}</p>
          </div>
          <Radar taste={lot.taste} on={tasted} />
          <p className={s.note} aria-live="polite">
            {tasted
              ? lot.note
              : `On the table ${lot.cup > 24 ? "tomorrow at 09:30" : `at ${clock(lot.cup)}`}. The dashed line is last week’s lot.`}
          </p>
          <button
            type="button"
            className={s.pack}
            disabled={!tasted}
            aria-pressed={packed.includes(lot.id)}
            onClick={() =>
              setPacked((p) =>
                p.includes(lot.id) ? p.filter((i) => i !== lot.id) : [...p, lot.id],
              )
            }
          >
            {packed.includes(lot.id) ? (
              <Check aria-hidden="true" />
            ) : (
              <Package aria-hidden="true" />
            )}
            {packed.includes(lot.id) ? "Sample packed" : "Pack a 50 g sample"}
          </button>
        </section>
      </div>
    </>
  );
}
