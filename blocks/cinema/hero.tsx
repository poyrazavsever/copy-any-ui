"use client";

import { type PointerEvent, useEffect, useRef } from "react";
import { goTo, useBooth } from "./booth";
import s from "./cinema.module.css";
import { clock, days, type FilmId, films, showings } from "./data";
import { floatDust } from "./dust";
import { Round, SHEET_NUMBERS } from "./round";

const N = films.length;
/** The nearest turn of slide i to position p, between lo and lo + N. */
const near = (i: number, p: number, lo: number) => ((((i - p - lo) % N) + N) % N) + lo;

/** The sheet that carries the main character moves a little by itself. */
const ACTOR: Record<FilmId, number> = { fox: 5, whale: 3, skerry: 5, train: 5 };

export function Hero() {
  const booth = useBooth();
  const { film, pickFilm, pickShowing, onLantern, dragTo, release } = booth;
  const stage = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const gate = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pos = useRef(0);
  const drag = useRef({ id: -1, x: 0, p: 0, moved: false, vx: 0, lx: 0, lt: 0 });

  useEffect(() => {
    const host = stage.current as HTMLDivElement;
    const ring = (el: HTMLElement) => {
      const o = host.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      return { x: b.x - o.x + b.width / 2, y: b.y - o.y + b.height / 2, r: b.width / 2 };
    };
    const dust = floatDust(canvas.current as HTMLCanvasElement, () => ({
      from: ring(gate.current as HTMLDivElement),
      to: ring(screen.current as HTMLDivElement),
    }));

    let last = 0;
    const off = onLantern(({ p, focus, moving }) => {
      pos.current = p;
      const plates = strip.current?.children ?? [];
      for (let k = 0; k < plates.length; k++) {
        const i = k % N;
        const own = near(i, p, -0.5);
        const at = k < N ? own : own > 1.5 ? own - N : own + N;
        (plates[k] as HTMLElement).style.transform = `translate3d(${at * 100}%,0,0)`;
      }
      const views = lens.current?.children ?? [];
      for (let i = 0; i < views.length; i++) {
        // the lens turns the picture round, so it crosses the screen the other way
        const at = near(i, p, -2);
        const view = views[i] as HTMLElement;
        view.style.transform = `translate3d(${-at * 118}%,0,0)`;
        view.style.visibility = Math.abs(at) < 0.98 ? "visible" : "hidden";
      }
      if (lens.current) {
        lens.current.style.filter = focus > 0.01 ? `blur(${(focus * 1.5).toFixed(3)}cqw)` : "";
        lens.current.style.willChange = moving ? "filter" : "";
      }
      const speed = p - last;
      if (Math.abs(speed) < 1) dust.stir(speed * 6);
      last = p;
    });

    // the sheets of paper sit at different depths and shift with the pointer
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let raf = 0;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lean = () => {
      x += (tx - x) * 0.09;
      y += (ty - y) * 0.09;
      screen.current?.style.setProperty("--px", x.toFixed(4));
      screen.current?.style.setProperty("--py", y.toFixed(4));
      raf = Math.hypot(tx - x, ty - y) > 0.002 ? requestAnimationFrame(lean) : 0;
    };
    const look = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const b = host.getBoundingClientRect();
      tx = ((e.clientX - b.x) / b.width - 0.5) * 2;
      ty = ((e.clientY - b.y) / b.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(lean);
    };
    if (!calm) host.addEventListener("pointermove", look, { passive: true });

    const sight = new IntersectionObserver(([e]) => {
      host.toggleAttribute("data-away", !e.isIntersecting);
    });
    sight.observe(host);

    return () => {
      dust.stop();
      off();
      cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", look);
      sight.disconnect();
    };
  }, [onLantern]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      p: pos.current,
      moved: false,
      vx: 0,
      lx: e.clientX,
      lt: e.timeStamp,
    };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    const plate = (strip.current?.children[0] as HTMLElement | undefined)?.offsetWidth ?? 1;
    if (!d.moved) {
      if (Math.abs(e.clientX - d.x) < 6) return;
      d.moved = true;
      d.x = e.clientX;
      d.p = pos.current;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const dt = Math.max(1, e.timeStamp - d.lt) / 1000;
    d.vx = d.vx * 0.6 + ((d.lx - e.clientX) / plate / dt) * 0.4;
    d.lx = e.clientX;
    d.lt = e.timeStamp;
    dragTo(d.p - (e.clientX - d.x) / plate);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    d.id = -1;
    if (d.moved) release(e.timeStamp - d.lt > 90 ? 0 : Math.max(-9, Math.min(9, d.vx)));
  };

  const now = films[film];
  const next = showings.filter((x) => x.film === now.id).slice(0, 3);

  return (
    <section className={s.hero} id="top" aria-labelledby="cinema-title">
      <div className={s.stage} ref={stage}>
        <svg className={s.beam} viewBox="0 0 100 62.5" aria-hidden="true">
          <defs>
            <linearGradient
              id="cinema-beam"
              gradientUnits="userSpaceOnUse"
              x1="9"
              y1="50"
              x2="54"
              y2="36"
            >
              <stop offset="0" stopColor="currentColor" stopOpacity=".85" />
              <stop offset=".3" stopColor="currentColor" stopOpacity=".34" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".13" />
            </linearGradient>
          </defs>
          <path d="M6.37 47.52L52.02 10.61L66.96 58.52L8.42 54.09Z" fill="url(#cinema-beam)" />
        </svg>
        <div className={s.beamTall} aria-hidden="true" />

        <div className={s.screen} ref={screen}>
          <div
            className={s.lens}
            ref={lens}
            role="img"
            aria-label={`A paper scene from ${now.title}`}
          >
            {films.map((f, i) => (
              <div
                key={f.id}
                className={s.view}
                style={{
                  transform: `translate3d(${-near(i, 0, -2) * 118}%,0,0)`,
                  visibility: i ? "hidden" : "visible",
                }}
              >
                {SHEET_NUMBERS.map((k) => (
                  <svg
                    key={k}
                    viewBox="0 0 800 800"
                    className={`${s.sheet} ${k === ACTOR[f.id] ? s[f.id] : ""}`}
                    style={{ "--depth": k } as React.CSSProperties}
                    aria-hidden="true"
                  >
                    <use href={`#cinema-${f.id}-${k}`} width="800" height="800" />
                  </svg>
                ))}
              </div>
            ))}
          </div>
        </div>

        <canvas className={s.dust} ref={canvas} />

        <div className={s.now}>
          <h1 id="cinema-title" aria-live="polite">
            <span className={s.hidden}>Now showing at Lampblack: </span>
            <span className={s.title} key={now.id}>
              {now.lines.map((l) => (
                <span key={l}>{l} </span>
              ))}
            </span>
          </h1>
          <p className={s.lead}>
            {now.line} {now.minutes} minutes, {now.ages}.
          </p>
          <ul className={s.times}>
            {next.map((x, i) => (
              <li key={x.id}>
                <button
                  type="button"
                  className={i ? s.ghost : s.primary}
                  onClick={() => {
                    pickShowing(x.id);
                    goTo("seats");
                  }}
                >
                  <span className={s.hidden}>Choose seats for </span>
                  {x.day ? days[x.day].name : "Tonight"} {clock(x.start)}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className={s.carrier}>
          <div className={s.gate} ref={gate} aria-hidden="true" />
          {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be laid out as a strip */}
          <div
            className={s.strip}
            ref={strip}
            role="group"
            aria-label="Glass slides, one for each film"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onClickCapture={(e) => {
              if (drag.current.moved) {
                e.preventDefault();
                e.stopPropagation();
                drag.current.moved = false;
              }
            }}
          >
            {films.map((f, i) => (
              <button
                type="button"
                key={f.id}
                className={s.plate}
                aria-pressed={i === film}
                aria-label={f.title}
                style={{ transform: `translate3d(${i * 100}%,0,0)` }}
                onClick={() => pickFilm(f.id)}
              >
                <Round film={f.id} />
              </button>
            ))}
            {films.map((f, i) => (
              <span
                key={f.id}
                className={s.plate}
                aria-hidden="true"
                style={{ transform: `translate3d(${(i > 1 ? i - N : i + N) * 100}%,0,0)` }}
                onClick={() => pickFilm(f.id)}
              >
                <Round film={f.id} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
